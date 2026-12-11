import type { Donation, DonationStatus } from "./foodwise";

export const SAMPLE_DONATION_STORAGE_KEY = "foodwise-sample-donations-v1";
export const DONATION_JOURNEY = ["Available", "Claimed", "Pickup Scheduled", "Collected", "Delivered"] as const;
export type DonationJourneyStatus = (typeof DONATION_JOURNEY)[number];

export type DonationAlert = {
  tone: "urgent" | "warning";
  label: "Overdue collection" | "Delayed delivery" | "Expiry approaching";
  detail: string;
};

const timeline = (
  listed: string,
  claimed?: string,
  pickupScheduled?: string,
  collected?: string,
  delivered?: string,
) => [
  { status: "Available" as const, at: listed },
  ...(claimed ? [{ status: "Claimed" as const, at: claimed }] : []),
  ...(pickupScheduled ? [{ status: "Pickup Scheduled" as const, at: pickupScheduled }] : []),
  ...(collected ? [{ status: "Collected" as const, at: collected }] : []),
  ...(delivered ? [{ status: "Delivered" as const, at: delivered }] : []),
];

/**
 * Invented, clearly labelled demonstrations. They are kept out of the PDF audit,
 * meal-waste figures, and the user's saved donation records.
 */
export const SAMPLE_DONATIONS: Donation[] = [
  {
    id: "FW-SAMPLE-1001",
    donor: "Central Dining Hall",
    foodName: "Vegetable rice bowls",
    description: "Sealed cooked portions collected for same-day community meals.",
    category: "Cooked food",
    quantity: 18,
    unit: "kg",
    preparedAt: "2026-12-01T11:30:00.000Z",
    deadline: "2026-12-01T20:00:00.000Z",
    storage: "Refrigerated at 4°C",
    allergens: "None declared",
    location: "Main kitchen dispatch desk",
    pickupWindow: "1:00–2:00 pm",
    contact: "Kitchen duty coordinator",
    receiver: "Community Meal Centre",
    status: "Delivered",
    demo: true,
    verificationCode: "FW-DEMO-1001",
    verifiedAt: "2026-12-01T13:45:00.000Z",
    collectedAt: "2026-12-01T13:45:00.000Z",
    deliveredAt: "2026-12-01T15:20:00.000Z",
    deliveryConfirmedBy: "Community Meal Centre",
    timeline: timeline("2026-12-01T11:35:00.000Z", "2026-12-01T12:05:00.000Z", "2026-12-01T12:30:00.000Z", "2026-12-01T13:45:00.000Z", "2026-12-01T15:20:00.000Z"),
  },
  {
    id: "FW-SAMPLE-1002",
    donor: "North Dining Kitchen",
    foodName: "Packed fruit and sandwiches",
    description: "Individually packed portions delivered to an evening support service.",
    category: "Packaged food",
    quantity: 40,
    unit: "portions",
    preparedAt: "2026-11-30T14:00:00.000Z",
    deadline: "2026-11-30T21:00:00.000Z",
    storage: "Covered and refrigerated",
    allergens: "Contains wheat and dairy",
    location: "Cold storage collection point",
    pickupWindow: "4:00–5:00 pm",
    contact: "Stores coordinator",
    receiver: "Neighbourhood Shelter",
    status: "Delivered",
    demo: true,
    verificationCode: "FW-DEMO-1002",
    verifiedAt: "2026-11-30T16:10:00.000Z",
    collectedAt: "2026-11-30T16:10:00.000Z",
    deliveredAt: "2026-11-30T17:25:00.000Z",
    deliveryConfirmedBy: "Neighbourhood Shelter",
    timeline: timeline("2026-11-30T14:10:00.000Z", "2026-11-30T14:40:00.000Z", "2026-11-30T15:20:00.000Z", "2026-11-30T16:10:00.000Z", "2026-11-30T17:25:00.000Z"),
  },
  {
    id: "FW-SAMPLE-1003",
    donor: "South Cafeteria",
    foodName: "Fresh mixed vegetables",
    description: "Crated vegetables awaiting onward delivery after verified collection.",
    category: "Vegetables",
    quantity: 12,
    unit: "kg",
    preparedAt: "2026-12-03T06:30:00.000Z",
    deadline: "2026-12-04T06:30:00.000Z",
    storage: "Cool, dry and covered",
    allergens: "None declared",
    location: "Service entrance",
    pickupWindow: "8:00–9:00 am",
    contact: "Cafeteria supervisor",
    receiver: "City Food Bank",
    status: "Collected",
    demo: true,
    verificationCode: "FW-DEMO-1003",
    verifiedAt: "2026-12-03T08:30:00.000Z",
    collectedAt: "2026-12-03T08:30:00.000Z",
    timeline: timeline("2026-12-03T06:35:00.000Z", "2026-12-03T07:00:00.000Z", "2026-12-03T07:30:00.000Z", "2026-12-03T08:30:00.000Z"),
  },
  {
    id: "FW-SAMPLE-1004",
    donor: "West Dining Hall",
    foodName: "Packed lentil meals",
    description: "Labelled meal boxes with a scheduled evening pickup.",
    category: "Cooked food",
    quantity: 8,
    unit: "kg",
    preparedAt: "2026-12-03T10:00:00.000Z",
    deadline: "2026-12-03T20:00:00.000Z",
    storage: "Refrigerated at 4°C",
    allergens: "None declared",
    location: "West service gate",
    pickupWindow: "4:00–5:00 pm",
    contact: "Duty manager",
    receiver: "Community Meal Centre",
    status: "Pickup Scheduled",
    demo: true,
    verificationCode: "FW-DEMO-1004",
    timeline: timeline("2026-12-03T10:05:00.000Z", "2026-12-03T10:40:00.000Z", "2026-12-03T11:15:00.000Z"),
  },
  {
    id: "FW-SAMPLE-1005",
    donor: "Central Dining Hall",
    foodName: "Fresh bananas",
    description: "Claimed fruit requiring an overdue pickup review.",
    category: "Fruits",
    quantity: 6,
    unit: "kg",
    preparedAt: "2026-12-02T09:00:00.000Z",
    deadline: "2026-12-03T12:00:00.000Z",
    storage: "Cool and covered",
    allergens: "None declared",
    location: "Produce stores",
    pickupWindow: "10:00–11:00 am",
    contact: "Stores coordinator",
    receiver: "Neighbourhood Shelter",
    status: "Claimed",
    demo: true,
    verificationCode: "FW-DEMO-1005",
    timeline: timeline("2026-12-02T09:05:00.000Z", "2026-12-02T09:30:00.000Z"),
  },
  {
    id: "FW-SAMPLE-1006",
    donor: "East Cafeteria",
    foodName: "Sealed yogurt cups",
    description: "Unclaimed packaged food retained as an expired sample record.",
    category: "Packaged food",
    quantity: 5,
    unit: "kg",
    preparedAt: "2026-12-01T08:00:00.000Z",
    deadline: "2026-12-02T08:00:00.000Z",
    storage: "Refrigerated at 4°C",
    allergens: "Contains dairy",
    location: "Cold storage collection point",
    pickupWindow: "Before 8:00 am",
    contact: "Cafeteria supervisor",
    receiver: "",
    status: "Expired",
    demo: true,
    verificationCode: "FW-DEMO-1006",
    timeline: timeline("2026-12-01T08:05:00.000Z"),
  },
];

export function donationStatusLabel(status: DonationStatus) {
  return status === "Available" ? "Listed" : status;
}

export function donationVerificationCode(donation: Donation) {
  if (donation.verificationCode) return donation.verificationCode;
  const normalized = donation.id.replace(/[^a-z0-9]/gi, "").toUpperCase();
  return `FW-${normalized.slice(-12).padStart(12, "0")}`;
}

export function donationQrPayload(donation: Donation) {
  return `FOODWISE|${donation.id}|${donationVerificationCode(donation)}`;
}

export function donationTimeline(donation: Donation) {
  const recorded = donation.timeline ?? [];
  const currentIndex = DONATION_JOURNEY.indexOf(donation.status as DonationJourneyStatus);
  return DONATION_JOURNEY.map((status, index) => {
    const event = recorded.find((item) => item.status === status);
    const reached = currentIndex >= index;
    return {
      status,
      at: event?.at ?? (status === "Available" ? donation.preparedAt : status === "Collected" ? donation.collectedAt : status === "Delivered" ? donation.deliveredAt : undefined),
      reached: reached || Boolean(event),
    };
  });
}

export function nextDonationStatus(status: DonationStatus): DonationJourneyStatus | null {
  const index = DONATION_JOURNEY.indexOf(status as DonationJourneyStatus);
  return index >= 0 && index < DONATION_JOURNEY.length - 1 ? DONATION_JOURNEY[index + 1]! : null;
}

export function recordDonationStatus(donation: Donation, status: DonationStatus, at: string, receiver?: string): Donation {
  return {
    ...donation,
    status,
    ...(receiver !== undefined ? { receiver } : {}),
    timeline: [...(donation.timeline ?? []).filter((event) => event.status !== status), { status, at }],
    ...(status === "Collected" ? { collectedAt: at } : {}),
    ...(status === "Delivered" ? { deliveredAt: at } : {}),
  };
}

export function advanceDonation(donation: Donation, status: DonationStatus, at: string, receiver?: string): Donation | null {
  if (nextDonationStatus(donation.status) !== status) return null;
  return recordDonationStatus(donation, status, at, receiver);
}

export function verifyDonationCollection(donation: Donation, code: string, at: string): Donation | null {
  if (code.trim().toUpperCase() !== donationVerificationCode(donation).toUpperCase()) return null;
  if (donation.status !== "Claimed" && donation.status !== "Pickup Scheduled") return null;
  return { ...recordDonationStatus(donation, "Collected", at), verifiedAt: at };
}

export function calculateRedistributionImpact(donations: Donation[]) {
  const completed = donations.filter((donation) => donation.status === "Delivered");
  const saved = donations.filter((donation) => donation.status === "Collected" || donation.status === "Delivered");
  const estimatedMeals = Math.round(completed.reduce((sum, donation) => sum + (donation.unit === "kg" ? donation.quantity * 2.5 : donation.quantity), 0));
  return {
    redistributedKg: completed.filter((donation) => donation.unit === "kg").reduce((sum, donation) => sum + donation.quantity, 0),
    completedDonations: completed.length,
    estimatedMeals,
    peopleSupported: Math.floor(estimatedMeals / 3),
    foodSavedKg: saved.filter((donation) => donation.unit === "kg").reduce((sum, donation) => sum + donation.quantity, 0),
  };
}

export function getDonationAlert(donation: Donation, now: Date): DonationAlert | null {
  if (donation.status === "Delivered" || donation.status === "Expired" || donation.status === "Cancelled") return null;
  const nowMs = now.getTime();
  const deadlineMs = new Date(donation.deadline).getTime();
  if (donation.status === "Collected") {
    const collectedMs = new Date(donation.collectedAt ?? "").getTime();
    if (Number.isFinite(collectedMs) && nowMs - collectedMs > 4 * 60 * 60 * 1000) {
      return { tone: "urgent", label: "Delayed delivery", detail: "Collected more than 4 hours ago without a delivery confirmation." };
    }
    return null;
  }
  if (Number.isFinite(deadlineMs) && deadlineMs < nowMs) {
    return { tone: "urgent", label: "Overdue collection", detail: `Safe-use deadline was ${donation.deadline.slice(0, 16).replace("T", " ")}.` };
  }
  if (Number.isFinite(deadlineMs) && deadlineMs - nowMs <= 6 * 60 * 60 * 1000) {
    return { tone: "warning", label: "Expiry approaching", detail: "Safe-use deadline is within 6 hours." };
  }
  return null;
}

export function restoreSampleDonations(value: unknown): Donation[] {
  if (!Array.isArray(value)) return SAMPLE_DONATIONS;
  return SAMPLE_DONATIONS.map((sample) => {
    const saved = value.find((item): item is Donation => Boolean(item && typeof item === "object" && "id" in item && item.id === sample.id));
    return saved ? { ...sample, ...saved, id: sample.id, demo: true } : sample;
  });
}

function certificateEscape(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character]!);
}

export function donationCertificateHtml(donation: Donation): string | null {
  if (donation.status !== "Delivered") return null;
  const values = {
    donor: certificateEscape(donation.donor),
    id: certificateEscape(donation.id),
    food: certificateEscape(donation.foodName),
    quantity: certificateEscape(`${donation.quantity} ${donation.unit}`),
    date: certificateEscape(donation.deliveredAt ?? donation.preparedAt),
    receiver: certificateEscape(donation.deliveryConfirmedBy || donation.receiver || "Not recorded"),
  };
  return `<!doctype html><html><head><meta charset="utf-8"><title>FoodWise Donation Certificate ${values.id}</title><style>body{font-family:Arial,sans-serif;background:#f3f7f3;color:#173c2b;padding:40px}main{max-width:800px;margin:auto;background:white;border:8px double #26734d;padding:56px;text-align:center}h1{color:#26734d;letter-spacing:2px}dl{display:grid;grid-template-columns:1fr 1fr;text-align:left;gap:18px;margin-top:40px}dt{font-size:12px;color:#587064;text-transform:uppercase}dd{margin:5px 0 0;font-size:18px;font-weight:bold}footer{margin-top:48px;font-size:13px;color:#587064}</style></head><body><main><p>FOODWISE</p><h1>DONATION CERTIFICATE</h1><p>This certificate records a successfully completed food redistribution.</p><dl><div><dt>Donor</dt><dd>${values.donor}</dd></div><div><dt>Donation ID</dt><dd>${values.id}</dd></div><div><dt>Food</dt><dd>${values.food}</dd></div><div><dt>Quantity</dt><dd>${values.quantity}</dd></div><div><dt>Delivery date</dt><dd>${values.date}</dd></div><div><dt>Receiver</dt><dd>${values.receiver}</dd></div></dl><footer>Generated by FoodWise Food Waste and Donation Management System${donation.demo ? " · Sample demonstration record" : ""}</footer></main></body></html>`;
}
