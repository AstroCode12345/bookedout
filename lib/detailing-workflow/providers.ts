import type {
  AppointmentSlot,
  BusinessConfig,
  EmailDraft,
  ProviderReceipt,
  WorkflowResult,
} from "./types";

export type AvailabilityRequest = {
  durationMinutes: number;
  receivedAt: string;
  timezone: string;
  simulateFailure?: boolean;
};

export interface CalendarProvider {
  getNextSlots(request: AvailabilityRequest): Promise<AppointmentSlot[]>;
}

export interface EmailProvider {
  send(
    draft: EmailDraft,
    options: { idempotencyKey: string },
  ): Promise<ProviderReceipt>;
}

export interface SmsProvider {
  send(
    to: string,
    body: string,
    options: { idempotencyKey: string },
  ): Promise<ProviderReceipt>;
}

export interface WorkflowStore {
  claim(messageId: string): Promise<boolean>;
  get(messageId: string): Promise<WorkflowResult | null>;
  complete(messageId: string, result: WorkflowResult): Promise<void>;
  release(messageId: string): Promise<void>;
  list(): Promise<WorkflowResult[]>;
}

export type WorkflowDependencies = {
  config: BusinessConfig;
  calendar: CalendarProvider;
  email: EmailProvider;
  sms: SmsProvider;
  store: WorkflowStore;
};
