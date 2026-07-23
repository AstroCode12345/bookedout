import type { BusinessConfig } from "./types";

export const detailingDemoConfig: BusinessConfig = {
  businessName: "Northline Auto Detail",
  timezone: "America/New_York",
  ownerPhone: "+15550142026",
  serviceDurations: {
    exterior_detail: 120,
    interior_detail: 180,
    full_detail: 240,
    paint_correction: null,
    ceramic_coating: null,
    unknown: null,
  },
};
