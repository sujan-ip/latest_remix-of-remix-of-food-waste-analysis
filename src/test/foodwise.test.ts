import { describe, expect, it } from "vitest";

import { calculateMetrics, SOURCE_DATA, restoreRecordedData, csvForRecords, makeDonationFromMeal, type MealRecord } from "@/lib/foodwise";
import { WASTE_SOURCE } from "@/lib/waste-source";

describe("FoodWise demo metrics and donation safety", () => {
  it("keeps surplus listed, confirmed collected, and kitchen waste as separate measures", () => {
    const metrics = calculateMetrics(SOURCE_DATA);

    expect(metrics.listedKg).toBe(0);
    expect(metrics.collectedKg).toBe(0);
    expect(metrics.wastedKg).toBeNull();
    expect(metrics.consumedKg).toBeNull();
    expect(metrics.successfulDonations).toBe(0);
  });

  it("does not create a donation unless measured surplus is explicitly confirmed safe", () => {
    const meal: MealRecord = {
      id: "test-meal",
      date: "2026-11-11",
      mealType: "Lunch",
      menuItems: "Rice and dal",
      expectedStudents: 100,
      peopleServed: 90,
      preparedKg: 20,
      wastedKg: 2.5,
      context: "",
      specialEvent: "",
    };

    const listingDetails = ["Kitchen", "Main gate", "Desk", "2026-11-11T12:00", "2026-11-11T16:00", "Refrigerated", "None declared", "1:00–3:00 pm"] as const;
    expect(makeDonationFromMeal(meal, false, 2.5, ...listingDetails)).toBeNull();
    expect(makeDonationFromMeal(meal, true, null, ...listingDetails)).toBeNull();
    expect(makeDonationFromMeal(meal, true, 0, ...listingDetails)).toBeNull();
    expect(makeDonationFromMeal(meal, true, 1.2, ...listingDetails)?.quantity).toBe(1.2);
    expect(makeDonationFromMeal(meal, true, 1.2, ...listingDetails)?.quantity).not.toBe(meal.wastedKg);
  });

  it("counts delivered donations as collected food and successful redistribution", () => {
    const donation = { id: "delivered", donor: "Kitchen", foodName: "Rice", description: "", category: "Cooked food" as const, quantity: 4, unit: "kg" as const, preparedAt: "2026-12-01T10:00", deadline: "2026-12-01T18:00", storage: "Chilled", allergens: "None", location: "Desk", pickupWindow: "Noon", contact: "Coordinator", receiver: "Food bank", status: "Delivered" as const };
    const metrics = calculateMetrics({ meals: [], donations: [donation] });
    expect(metrics.collectedKg).toBe(4);
    expect(metrics.successfulDonations).toBe(1);
  });

  it("keeps explicit consumed-weight totals separate and blank until measured", () => {
    const meal: MealRecord = { id: "measured", date: "2026-11-11", mealType: "Lunch", menuItems: "Rice", expectedStudents: null, peopleServed: null, preparedKg: null, consumedKg: 62, wastedKg: 8.2, context: "", specialEvent: "" };
    const metrics = calculateMetrics({ meals: [meal], donations: [] });

    expect(metrics.consumedKg).toBe(62);
    expect(metrics.wastedKg).toBe(8.2);
  });
});

describe("Campus PDF source data", () => {
  it.each([
    ["Jun-24", 3994.4], ["Jul-24", 3023.1], ["Aug-24", 2342.35],
    ["Sep-24", 3731.6], ["Oct-24", 3486.2], ["Nov-24", 2456.7],
    ["Dec-24", 3421.8], ["Jan-25", 2176.77], ["Feb-25", 1874.86],
    ["Mar-25", 1962.05], ["Apr-25", 2256.8], ["May-25", 2273.6],
  ])("imports %s exactly from the monthly table", (month, waste) => {
    expect(WASTE_SOURCE.months.find((row) => row.month === month)?.wasteKg).toBe(waste);
  });
  it("matches the reported annual total", () => {
    expect(WASTE_SOURCE.months).toHaveLength(12);
    expect(WASTE_SOURCE.months.reduce((sum, row) => sum + row.wasteKg, 0)).toBeCloseTo(33000.23, 2);
    expect(WASTE_SOURCE.annualWasteKg).toBe(33000.23);
  });
  it("uses the findings population and per-person measurements", () => {
    expect(WASTE_SOURCE.population).toBe(12905);
    expect(WASTE_SOURCE.dailyWasteKg).toBe(90.41);
    expect(WASTE_SOURCE.annualWastePerPersonKg).toBe(2.56);
    expect(WASTE_SOURCE.dailyWastePerPersonGrams).toBe(7);
  });
  it("removes legacy demo rows and preserves manually recorded rows", () => {
    const saved = { id: "saved", demo: false };
    expect(restoreRecordedData({ meals: [{ id: "m-1", demo: true }, saved], donations: [{ id: "d-1", demo: true }] })).toEqual({ meals: [saved], donations: [] });
  });
  it("exports all source months without creating donation records", () => {
    const csv = csvForRecords(SOURCE_DATA);
    expect(csv.split("\n")).toHaveLength(13);
    expect(csv).toContain('"Jun-24"');
    expect(csv).toContain('"3994.4"');
    expect(csvForRecords(SOURCE_DATA, false).split("\n")).toHaveLength(1);
  });
});
import { monthlyBreakdown, highestMonths, halfYearTotals } from "@/lib/waste-source";
describe("Derived PDF figures", () => {
  it("divides each month by its days and the campus population", () => {
    const jun = monthlyBreakdown()[0]!;
    expect(jun.days).toBe(30);
    expect(jun.dailyKg).toBeCloseTo(133.15, 2);
    expect(jun.gramsPerPersonDay).toBeCloseTo(10.32, 2);
  });
  it("ranks Jun-24 as the highest month and splits the year in halves", () => {
    expect(highestMonths(1)[0]?.month).toBe("Jun-24");
    const h = halfYearTotals();
    expect(h.first + h.second).toBeCloseTo(33000.23, 2);
  });
});
