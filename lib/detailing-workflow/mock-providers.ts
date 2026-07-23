import type {
  AvailabilityRequest,
  CalendarProvider,
  EmailProvider,
  SmsProvider,
  WorkflowStore,
} from "./providers";
import type {
  AppointmentSlot,
  EmailDraft,
  ProviderReceipt,
  WorkflowResult,
} from "./types";

export class MockCalendarProvider implements CalendarProvider {
  async getNextSlots(
    request: AvailabilityRequest,
  ): Promise<AppointmentSlot[]> {
    if (request.simulateFailure) {
      throw new Error("Simulated Google Calendar timeout");
    }

    const received = new Date(request.receivedAt);
    const base = Number.isNaN(received.getTime()) ? new Date() : received;
    const candidates = [
      { daysAhead: 1, hourUtc: 13 },
      { daysAhead: 2, hourUtc: 17 },
      { daysAhead: 3, hourUtc: 14 },
      { daysAhead: 4, hourUtc: 16 },
      { daysAhead: 5, hourUtc: 13 },
    ];
    const slots: AppointmentSlot[] = [];

    for (const candidate of candidates) {
      const start = new Date(base);
      start.setUTCDate(start.getUTCDate() + candidate.daysAhead);
      start.setUTCHours(candidate.hourUtc, 0, 0, 0);
      if (start.getUTCDay() === 0 || start.getUTCDay() === 6) continue;

      const end = new Date(start.getTime() + request.durationMinutes * 60_000);
      slots.push({
        start: start.toISOString(),
        end: end.toISOString(),
        display: formatSlot(start, request.timezone),
      });
      if (slots.length === 3) break;
    }

    return slots;
  }
}

export class MockEmailProvider implements EmailProvider {
  async send(
    _draft: EmailDraft,
    options: { idempotencyKey: string },
  ): Promise<ProviderReceipt> {
    return receipt("gmail-test", `email_${stableId(options.idempotencyKey)}`);
  }
}

export class MockSmsProvider implements SmsProvider {
  async send(
    _to: string,
    _body: string,
    options: { idempotencyKey: string },
  ): Promise<ProviderReceipt> {
    return receipt("twilio-test", `sms_${stableId(options.idempotencyKey)}`);
  }
}

export class MemoryWorkflowStore implements WorkflowStore {
  private readonly claims = new Set<string>();
  private readonly results = new Map<string, WorkflowResult>();

  async claim(messageId: string): Promise<boolean> {
    if (this.claims.has(messageId) || this.results.has(messageId)) return false;
    this.claims.add(messageId);
    return true;
  }

  async get(messageId: string): Promise<WorkflowResult | null> {
    return this.results.get(messageId) ?? null;
  }

  async complete(messageId: string, result: WorkflowResult): Promise<void> {
    this.claims.delete(messageId);
    this.results.set(messageId, result);
  }

  async release(messageId: string): Promise<void> {
    this.claims.delete(messageId);
  }

  async list(): Promise<WorkflowResult[]> {
    return [...this.results.values()].toSorted(
      (a, b) =>
        new Date(b.lead.receivedAt).getTime() -
        new Date(a.lead.receivedAt).getTime(),
    );
  }
}

function receipt(provider: string, id: string): ProviderReceipt {
  return {
    provider,
    id,
    acceptedAt: new Date().toISOString(),
  };
}

function stableId(value: string): string {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function formatSlot(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone,
  }).format(date);
}
