import type {
  DetailingService,
  ExtractedInquiry,
  InboundEmail,
} from "./types";

const PHONE_PATTERN =
  /(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/;
const VEHICLE_LINE_PATTERN = /(?:vehicle|car)\s*:\s*([^\n\r]+)/i;
const VEHICLE_INLINE_PATTERN =
  /\b((?:19|20)\d{2}\s+[A-Za-z][A-Za-z0-9-]*(?:\s+[A-Za-z][A-Za-z0-9-]*){0,2})\b/;
const PREFERRED_TIMING_PATTERN =
  /\b(today|tomorrow|this weekend|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;

const serviceRules: Array<{
  service: DetailingService;
  label: string;
  patterns: RegExp[];
}> = [
  {
    service: "ceramic_coating",
    label: "Ceramic coating",
    patterns: [/ceramic coating/i, /\bceramic\b/i],
  },
  {
    service: "paint_correction",
    label: "Paint correction",
    patterns: [/paint correction/i, /swirl removal/i],
  },
  {
    service: "full_detail",
    label: "Full detail",
    patterns: [
      /full detail/i,
      /inside and out/i,
      /interior (?:and|&|\+) exterior/i,
      /exterior (?:and|&|\+) interior/i,
    ],
  },
  {
    service: "interior_detail",
    label: "Interior detail",
    patterns: [/interior detail/i, /deep clean(?:ing)? (?:the )?interior/i],
  },
  {
    service: "exterior_detail",
    label: "Exterior detail",
    patterns: [/exterior detail/i, /exterior wash/i],
  },
];

export function extractInquiry(email: InboundEmail): ExtractedInquiry {
  const customerName = extractName(email);
  const customerPhone = email.body.match(PHONE_PATTERN)?.[0] ?? null;
  const vehicle = extractVehicle(email.body);
  const matchedService = serviceRules.find((rule) =>
    rule.patterns.some((pattern) => pattern.test(email.body)),
  );
  const service = matchedService?.service ?? "unknown";
  const serviceLabel = matchedService?.label ?? null;
  const preferredTiming =
    email.body.match(PREFERRED_TIMING_PATTERN)?.[0] ?? null;
  const needsMoreInfo = vehicle === null || service === "unknown";

  return {
    customerName,
    customerEmail: email.fromEmail,
    customerPhone,
    vehicle,
    service,
    serviceLabel,
    preferredTiming,
    needsMoreInfo,
    summary: buildSummary({
      serviceLabel,
      vehicle,
      preferredTiming,
    }),
  };
}

function extractName(email: InboundEmail): string {
  const supplied = email.fromName?.trim();
  if (supplied) return supplied;

  const localPart = email.fromEmail.split("@")[0] ?? "there";
  const words = localPart
    .replace(/[._-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0]?.toUpperCase() + word.slice(1));
  return words.join(" ") || "there";
}

function extractVehicle(body: string): string | null {
  const lineMatch = body.match(VEHICLE_LINE_PATTERN)?.[1]?.trim();
  if (lineMatch) return trimVehicle(lineMatch);

  const inlineMatch = body.match(VEHICLE_INLINE_PATTERN)?.[1]?.trim();
  return inlineMatch ? trimVehicle(inlineMatch) : null;
}

function trimVehicle(value: string): string {
  return value
    .split(/[.,;!?]|\s+(?:and|that|which|with)\s+/i)[0]
    .trim();
}

function buildSummary({
  serviceLabel,
  vehicle,
  preferredTiming,
}: {
  serviceLabel: string | null;
  vehicle: string | null;
  preferredTiming: string | null;
}): string {
  if (!serviceLabel && !vehicle) {
    return "Detailing inquiry with service and vehicle details still needed.";
  }

  const parts = [
    serviceLabel ?? "Detailing service not specified",
    vehicle ? `for a ${vehicle}` : "with vehicle details still needed",
  ];
  if (preferredTiming) parts.push(`preferred timing: ${preferredTiming}`);
  return `${parts.join(" · ")}.`;
}
