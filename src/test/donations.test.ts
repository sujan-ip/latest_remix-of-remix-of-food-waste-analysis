import { describe, expect, it } from "vitest";

import type { Donation } from "@/lib/foodwise";
import {
  advanceDonation,
  calculateRedistributionImpact,
  donationCertificateHtml,
  donationQrPayload,
  getDonationAlert,
  restoreSampleDonations,
  SAMPLE_DONATIONS,
  verifyDonationCollection,
} from "@/lib/donations";

const claimed = SAMPLE_DONATIONS.find((donation) => donation.id === "FW-SAMPLE-1005")!;

describe("Donation redistribution tracking", () => {
  it("calculates impact only from completed and rescued donation records", () => {
    expect(calculateRedistributionImpact(SAMPLE_DONATIONS)).toEqual({
      redistributedKg: 18,
      completedDonations: 2,
      estimatedMeals: 85,
      peopleSupported: 28,
      foodSavedKg: 30,
    });
  });

  it("records each allowed status update with its timestamp", () => {
    const updated = advanceDonation(claimed, "Pickup Scheduled", "2026-12-03T10:00:00.000Z");
    expect(updated?.status).toBe("Pickup Scheduled");
    expect(updated?.timeline?.at(-1)).toEqual({ status: "Pickup Scheduled", at: "2026-12-03T10:00:00.000Z" });
  });

  it("does not allow a donation to skip a journey stage", () => {
    expect(advanceDonation(claimed, "Delivered", "2026-12-03T10:00:00.000Z")).toBeNull();
  });

  it("verifies the donation's unique QR code before confirming collection", () => {
    const at = "2026-12-03T11:00:00.000Z";
    const verified = verifyDonationCollection(claimed, "fw-demo-1005", at);
    expect(verified?.status).toBe("Collected");
    expect(verified?.verifiedAt).toBe(at);
    expect(verifyDonationCollection(claimed, "wrong-code", at)).toBeNull();
    expect(donationQrPayload(claimed)).toContain("FW-SAMPLE-1005|FW-DEMO-1005");
  });

  it("flags overdue collection and delayed delivery separately", () => {
    expect(getDonationAlert(claimed, new Date("2026-12-03T15:51:00.000Z"))?.label).toBe("Overdue collection");
    const collected = SAMPLE_DONATIONS.find((donation) => donation.id === "FW-SAMPLE-1003")!;
    expect(getDonationAlert(collected, new Date("2026-12-03T15:51:00.000Z"))?.label).toBe("Delayed delivery");
  });

  it("creates certificates only for delivered donations and escapes record text", () => {
    const delivered = SAMPLE_DONATIONS.find((donation) => donation.status === "Delivered")!;
    expect(donationCertificateHtml(claimed)).toBeNull();
    expect(donationCertificateHtml(delivered)).toContain("FW-SAMPLE-1001");
    const unsafe: Donation = { ...delivered, donor: "<script>alert('x')</script>" };
    expect(donationCertificateHtml(unsafe)).not.toContain("<script>alert");
  });

  it("restores labelled sample updates without replacing the sample set", () => {
    const saved = { ...claimed, status: "Collected" as const, demo: false };
    const restored = restoreSampleDonations([saved]);
    expect(restored).toHaveLength(SAMPLE_DONATIONS.length);
    expect(restored.find((donation) => donation.id === claimed.id)?.demo).toBe(true);
    expect(restored.find((donation) => donation.id === claimed.id)?.status).toBe("Collected");
  });
});
