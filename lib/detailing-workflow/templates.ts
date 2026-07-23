import type {
  AppointmentSlot,
  BusinessConfig,
  EmailDraft,
  ExtractedInquiry,
  InboundEmail,
  LeadStatus,
} from "./types";

export function composeCustomerEmail({
  email,
  inquiry,
  slots,
  calendarLookupFailed,
  config,
}: {
  email: InboundEmail;
  inquiry: ExtractedInquiry;
  slots: AppointmentSlot[];
  calendarLookupFailed: boolean;
  config: BusinessConfig;
}): EmailDraft {
  const firstName = inquiry.customerName.split(" ")[0] || "there";
  const greeting = `Hi ${firstName},`;
  const thanks = inquiry.vehicle && inquiry.serviceLabel
    ? `Thanks for reaching out about a ${inquiry.serviceLabel.toLowerCase()} for your ${inquiry.vehicle}.`
    : "Thanks for reaching out about getting your vehicle detailed.";
  const busyLine = "We’re busy right now, but we’d be happy to help.";

  let action: string;
  if (inquiry.needsMoreInfo) {
    const missing = [
      inquiry.vehicle ? null : "the year, make, and model of the vehicle",
      inquiry.serviceLabel
        ? null
        : "whether you want an interior, exterior, or full detail",
    ].filter(Boolean);
    action = `Could you send ${joinNaturalLanguage(missing as string[])}? Once we have that, we’ll send the next available times.`;
  } else if (calendarLookupFailed) {
    action = "I’ll check the schedule and get right back to you.";
  } else {
    action = `Our next openings are ${joinNaturalLanguage(
      slots.map((slot) => slot.display),
    )}. Reply with the one that works best and we’ll confirm it.`;
  }

  return {
    to: inquiry.customerEmail,
    subject: email.subject.toLowerCase().startsWith("re:")
      ? email.subject
      : `Re: ${email.subject}`,
    body: [greeting, "", thanks, busyLine, action, "", `— ${config.businessName}`].join(
      "\n",
    ),
  };
}

export function composeOwnerSms({
  inquiry,
  status,
  slotsOffered,
}: {
  inquiry: ExtractedInquiry;
  status: LeadStatus;
  slotsOffered: boolean;
}): string {
  const details = [
    inquiry.customerName,
    inquiry.vehicle,
    inquiry.serviceLabel,
  ].filter(Boolean);
  const action =
    status === "needs_details"
      ? "BookedOut asked for the missing vehicle or service details."
      : slotsOffered
        ? "BookedOut emailed three openings. Waiting for the customer."
        : "BookedOut replied and flagged the schedule for a manual check.";

  return `New detail request: ${details.join(", ")}. ${action}`;
}

function joinNaturalLanguage(values: string[]): string {
  if (values.length === 0) return "";
  if (values.length === 1) return values[0];
  if (values.length === 2) return `${values[0]} or ${values[1]}`;
  return `${values.slice(0, -1).join(", ")}, or ${values.at(-1)}`;
}
