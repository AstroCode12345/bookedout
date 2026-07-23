import { extractInquiry } from "./parser";
import type { WorkflowDependencies } from "./providers";
import {
  composeCustomerEmail,
  composeOwnerSms,
} from "./templates";
import type {
  AppointmentSlot,
  InboundEmail,
  TimelineEvent,
  WorkflowOptions,
  WorkflowResult,
} from "./types";

export class DetailingLeadWorkflow {
  constructor(private readonly dependencies: WorkflowDependencies) {}

  async process(
    email: InboundEmail,
    options: WorkflowOptions = {},
  ): Promise<WorkflowResult> {
    validateEmail(email);

    const existing = await this.dependencies.store.get(email.messageId);
    if (existing) return { ...existing, duplicate: true };

    const claimed = await this.dependencies.store.claim(email.messageId);
    if (!claimed) {
      const result = await this.dependencies.store.get(email.messageId);
      if (result) return { ...result, duplicate: true };
      throw new Error("This message is already being processed");
    }

    const startedAt = Date.now();
    const timeline: TimelineEvent[] = [];
    const addEvent = (
      event: Omit<TimelineEvent, "elapsedMs">,
    ): void => {
      timeline.push({ ...event, elapsedMs: Date.now() - startedAt });
    };

    try {
      addEvent({
        key: "received",
        label: "Email received",
        detail: `Accepted Gmail message ${email.messageId}`,
        state: "success",
      });

      const inquiry = extractInquiry(email);
      addEvent({
        key: "extracted",
        label: "Inquiry understood",
        detail: inquiry.summary,
        state: "success",
      });

      let slots: AppointmentSlot[] = [];
      let calendarLookupFailed = false;
      const duration =
        this.dependencies.config.serviceDurations[inquiry.service];

      if (inquiry.needsMoreInfo) {
        addEvent({
          key: "availability",
          label: "Calendar deferred",
          detail: "Vehicle or service details are needed before offering times.",
          state: "skipped",
        });
      } else if (duration === null) {
        calendarLookupFailed = true;
        addEvent({
          key: "availability",
          label: "Manual schedule review",
          detail:
            "This service needs an estimate before an appointment length is known.",
          state: "fallback",
        });
      } else {
        try {
          slots = await this.dependencies.calendar.getNextSlots({
            durationMinutes: duration,
            receivedAt: email.receivedAt,
            timezone: this.dependencies.config.timezone,
            simulateFailure: options.simulateCalendarFailure,
          });
          addEvent({
            key: "availability",
            label: "Three openings found",
            detail: slots.map((slot) => slot.display).join(" · "),
            state: "success",
          });
        } catch {
          calendarLookupFailed = true;
          addEvent({
            key: "availability",
            label: "Calendar fallback used",
            detail: "The response will promise a manual schedule check.",
            state: "fallback",
          });
        }
      }

      const response = composeCustomerEmail({
        email,
        inquiry,
        slots,
        calendarLookupFailed,
        config: this.dependencies.config,
      });
      addEvent({
        key: "drafted",
        label: "Personal reply prepared",
        detail: "Plain-language detailing response, without marketing jargon.",
        state: "success",
      });

      const status = inquiry.needsMoreInfo
        ? "needs_details"
        : "waiting_for_customer";
      const ownerSms = composeOwnerSms({
        inquiry,
        status,
        slotsOffered: slots.length > 0,
      });
      const emailReceipt = await this.dependencies.email.send(response, {
        idempotencyKey: `${email.messageId}:customer-email`,
      });
      addEvent({
        key: "email_sent",
        label: "Customer email sent",
        detail: `Accepted by ${emailReceipt.provider}`,
        state: "success",
      });

      let smsReceipt = null;
      try {
        smsReceipt = await this.dependencies.sms.send(
          this.dependencies.config.ownerPhone,
          ownerSms,
          { idempotencyKey: `${email.messageId}:owner-sms` },
        );
        addEvent({
          key: "owner_notified",
          label: "Owner summary sent",
          detail: `Accepted by ${smsReceipt.provider}`,
          state: "success",
        });
      } catch {
        addEvent({
          key: "owner_notified",
          label: "Owner SMS delayed",
          detail: "Customer response succeeded; owner notification needs retry.",
          state: "fallback",
        });
      }

      const result: WorkflowResult = {
        lead: {
          id: `lead_${stableId(email.messageId)}`,
          sourceMessageId: email.messageId,
          status,
          inquiry,
          originalEmail: email,
          slots,
          calendarLookupFailed,
          response,
          ownerSms,
          receivedAt: email.receivedAt,
          responseSentAt: emailReceipt.acceptedAt,
          ownerNotifiedAt: smsReceipt?.acceptedAt ?? null,
        },
        emailReceipt,
        smsReceipt,
        timeline,
        processingMs: Date.now() - startedAt,
        duplicate: false,
      };

      addEvent({
        key: "saved",
        label: "Lead saved",
        detail:
          status === "needs_details"
            ? "Waiting for vehicle or service details."
            : "Waiting for the customer to choose an opening.",
        state: "success",
      });
      result.processingMs = Date.now() - startedAt;
      await this.dependencies.store.complete(email.messageId, result);
      return result;
    } catch (error) {
      await this.dependencies.store.release(email.messageId);
      throw error;
    }
  }
}

function validateEmail(email: InboundEmail): void {
  if (!email.messageId.trim()) throw new Error("messageId is required");
  if (!email.fromEmail.includes("@")) throw new Error("fromEmail is invalid");
  if (!email.subject.trim()) throw new Error("subject is required");
  if (!email.body.trim()) throw new Error("body is required");
  if (Number.isNaN(new Date(email.receivedAt).getTime())) {
    throw new Error("receivedAt must be a valid date");
  }
}

function stableId(value: string): string {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash).toString(36);
}
