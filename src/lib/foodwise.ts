import { WASTE_SOURCE } from "./waste-source";

export type MealType = "Breakfast" | "Brunch" | "Lunch" | "Snacks" | "Dinner";
export type FoodCategory = "Cooked food" | "Packaged food" | "Vegetables" | "Fruits" | "Other";
export type DonationStatus = "Available" | "Claimed" | "Pickup Scheduled" | "Collected" | "Delivered" | "Expired" | "Cancelled";

export type MealRecord = {
  id: string;
  date: string;
  mealType: MealType;
  menuItems: string;
  expectedStudents: number | null;
  peopleServed: number | null;
  preparedKg: number | null;
  consumedKg?: number | null;
  wastedKg: number | null;
  context: string;
  specialEvent: string;
  demo?: boolean;
};

export type Donation = {
  id: string;
  donor: string;
  foodName: string;
  description: string;
  category: FoodCategory;
  quantity: number;
  unit: "kg" | "portions";
  preparedAt: string;
  deadline: string;
  storage: string;
  allergens: string;
  location: string;
  pickupWindow: string;
  contact: string;
  receiver: string;
  status: DonationStatus;
  demo?: boolean;
  verificationCode?: string;
  verifiedAt?: string;
  collectedAt?: string;
  deliveredAt?: string;
  deliveryConfirmedBy?: string;
  deliveryProofPhoto?: string;
  deliveryProofName?: string;
  timeline?: { status: DonationStatus; at: string }[];
};

export type FoodWiseData = { meals: MealRecord[]; donations: Donation[] };

export const STORAGE_KEY = "foodwise-pdf-source-v2";
export const LEGACY_STORAGE_KEY = "foodwise-prototype-v1";
export const SOURCE_DATA: FoodWiseData = { meals: [], donations: [] };

export function restoreRecordedData(value: unknown): FoodWiseData {
  if (!value || typeof value !== "object" || !("meals" in value) || !("donations" in value) || !Array.isArray(value.meals) || !Array.isArray(value.donations)) return SOURCE_DATA;
  return {
    meals: (value.meals as MealRecord[]).filter((meal) => meal && !meal.demo),
    donations: (value.donations as Donation[]).filter((donation) => donation && !donation.demo),
  };
}

export function calculateMetrics(data: FoodWiseData) {
  const prepared = data.meals.reduce((sum, meal) => sum + (meal.preparedKg ?? 0), 0);
  const consumed = data.meals.reduce((sum, meal) => sum + (meal.consumedKg ?? 0), 0);
  const measuredWaste = data.meals.reduce((sum, meal) => sum + (meal.wastedKg ?? 0), 0);
  const listedKg = data.donations.filter((donation) => donation.unit === "kg" && donation.status !== "Cancelled").reduce((sum, donation) => sum + donation.quantity, 0);
  const collectedKg = data.donations.filter((donation) => donation.unit === "kg" && (donation.status === "Collected" || donation.status === "Delivered")).reduce((sum, donation) => sum + donation.quantity, 0);
  return {
    preparedKg: data.meals.some((meal) => meal.preparedKg !== null) ? prepared : null,
    consumedKg: data.meals.some((meal) => meal.consumedKg != null) ? consumed : null,
    wastedKg: data.meals.some((meal) => meal.wastedKg !== null) ? measuredWaste : null,
    wasteRate: prepared > 0 && data.meals.some((meal) => meal.wastedKg !== null) ? (measuredWaste / prepared) * 100 : null,
    listedKg,
    collectedKg,
    activeListings: data.donations.filter((donation) => donation.status === "Available" || donation.status === "Claimed" || donation.status === "Pickup Scheduled").length,
    successfulDonations: data.donations.filter((donation) => donation.status === "Collected" || donation.status === "Delivered").length,
    activeDonors: new Set(data.donations.filter((donation) => donation.status !== "Expired" && donation.status !== "Cancelled").map((donation) => donation.donor)).size,
    activeReceivers: new Set(data.donations.filter((donation) => donation.status === "Collected" || donation.status === "Delivered" || donation.status === "Claimed" || donation.status === "Pickup Scheduled").map((donation) => donation.receiver).filter(Boolean)).size,
  };
}

export function makeDonationFromMeal(
  meal: MealRecord,
  safeAndSuitable: boolean,
  safeSurplusKg: number | null,
  donor: string,
  location: string,
  contact: string,
  preparedAt: string,
  deadline: string,
  storage: string,
  allergens: string,
  pickupWindow: string,
): Donation | null {
  if (!safeAndSuitable || safeSurplusKg === null || safeSurplusKg <= 0) return null;
  return {
    id: `d-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`,
    donor,
    foodName: meal.menuItems || `${meal.mealType} surplus`,
    description: `Surplus from ${meal.mealType.toLowerCase()} meal service.`,
    category: "Cooked food",
    quantity: safeSurplusKg,
    unit: "kg",
    preparedAt,
    deadline,
    storage,
    allergens,
    location,
    pickupWindow,
    contact,
    receiver: "",
    status: "Available",
  };
}

export function csvForRecords(data: FoodWiseData, includeSource = true) {
  const rows = [
    ["Record type", "Date", "Name / meal", "Quantity / prepared (kg)", "Consumed (kg)", "Waste (kg)", "Status"],
    ...(includeSource ? WASTE_SOURCE.months.map((row) => ["Campus monthly waste", row.month, "Campus audit · data_source.pdf, page 2", "", "", String(row.wasteKg), "PDF source · 2024–25"]) : []),
    ...data.meals.map((meal) => ["Meal", meal.date, `${meal.mealType}: ${meal.menuItems}`, String(meal.preparedKg ?? ""), String(meal.consumedKg ?? ""), String(meal.wastedKg ?? ""), meal.demo ? "Demo" : "Recorded"]),
    ...data.donations.map((donation) => ["Donation", donation.preparedAt.slice(0, 10), donation.foodName, `${donation.quantity} ${donation.unit}`, "", "", donation.status]),
  ];
  return rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
}
const sample = (id: string, date: string, mealType: MealType, menuItems: string, expected: number, served: number, preparedKg: number, consumedKg: number, wastedKg: number): MealRecord =>
  ({ id: `sample-${id}`, date, mealType, menuItems, expectedStudents: expected, peopleServed: served, preparedKg, consumedKg, wastedKg, context: "Sample entry", specialEvent: "", demo: true });

/** Made-up example meals, shown only in meal-level analytics and never added to the PDF totals or saved. */
export const SAMPLE_MEALS: MealRecord[] = [
  sample("1", "2026-11-23", "Breakfast", "Poha and tea", 400, 360, 60, 54, 6),
  sample("2", "2026-11-23", "Lunch", "Rice, dal and sabzi", 900, 820, 180, 158, 22),
  sample("3", "2026-11-23", "Snacks", "Samosa", 350, 330, 35, 33, 2),
  sample("4", "2026-11-23", "Dinner", "Roti, paneer and rice", 850, 760, 170, 146, 24),
  sample("5", "2026-11-24", "Breakfast", "Idli and sambar", 400, 370, 58, 53, 5),
  sample("6", "2026-11-24", "Lunch", "Rajma chawal", 900, 860, 175, 160, 15),
  sample("7", "2026-11-24", "Snacks", "Sandwich", 350, 300, 30, 26.5, 3.5),
  sample("8", "2026-11-24", "Dinner", "Roti, mixed veg and dal", 850, 700, 165, 137, 28),
  sample("9", "2026-11-25", "Breakfast", "Poha and tea", 400, 340, 60, 52, 8),
  sample("10", "2026-11-25", "Lunch", "Rice, dal and sabzi", 900, 800, 180, 154, 26),
  sample("11", "2026-11-25", "Snacks", "Samosa", 350, 340, 35, 33.5, 1.5),
  sample("12", "2026-11-25", "Dinner", "Roti, paneer and rice", 850, 780, 170, 151, 19),
];

export const withSampleMeals = (data: FoodWiseData): FoodWiseData => ({ ...data, meals: [...data.meals, ...SAMPLE_MEALS] });
