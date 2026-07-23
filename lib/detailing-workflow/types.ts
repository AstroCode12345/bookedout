export type DetailingService =
  | "exterior_detail"
  | "interior_detail"
  | "full_detail"
  | "paint_correction"
  | "ceramic_coating"
  | "unknown";

export type LeadStatus =
  | "processing"
  | "waiting_for_customer"
  | "needs_details"
  | "failed";

export type InboundEmail = {
  messageId: string;
  fromName?: string;
  fromEmail: string;
  subject: string;
  body: string;
  receivedAt: string;
};

export type ExtractedInquiry = {
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  vehicle: string | null;
  service: DetailingService;
  serviceLabel: string | null;
  preferredTiming: string | null;
  needsMoreInfo: boolean;
  summary: string;
};

export type AppointmentSlot = {
  start: string;
  end: string;
  display: string;
};

export type EmailDraft = {
  to: string;
  subject: string;
  body: string;
};

export type ProviderReceipt = {
  provider: string;
  id: string;
  acceptedAt: string;
};

export type TimelineEvent = {
  key:
    | "received"
    | "extracted"
    | "availability"
    | "drafted"
    | "email_sent"
    | "owner_notified"
    | "saved";
  label: string;
  detail: string;
  elapsedMs: number;
  state: "success" | "fallback" | "skipped";
};

export type LeadRecord = {
  id: string;
  sourceMessageId: string;
  status: LeadStatus;
  inquiry: ExtractedInquiry;
  originalEmail: InboundEmail;
  slots: AppointmentSlot[];
  calendarLookupFailed: boolean;
  response: EmailDraft;
  ownerSms: string;
  receivedAt: string;
  responseSentAt: string;
  ownerNotifiedAt: string | null;
};

export type WorkflowResult = {
  lead: LeadRecord;
  emailReceipt: ProviderReceipt;
  smsReceipt: ProviderReceipt | null;
  timeline: TimelineEvent[];
  processingMs: number;
  duplicate: boolean;
};

export type BusinessConfig = {
  businessName: string;
  timezone: string;
  ownerPhone: string;
  serviceDurations: Record<DetailingService, number | null>;
};

export type WorkflowOptions = {
  simulateCalendarFailure?: boolean;
};
