export const WASTE_SOURCE = {
  institution: "Campus food waste audit",
  period: "June 2024 – May 2025",
  population: 12905,
  annualWasteKg: 33000.23,
  dailyWasteKg: 90.41,
  annualWastePerPersonKg: 2.56,
  dailyWastePerPersonGrams: 7,
  months: [
    { month: "Jun-24", wasteKg: 3994.4 },
    { month: "Jul-24", wasteKg: 3023.1 },
    { month: "Aug-24", wasteKg: 2342.35 },
    { month: "Sep-24", wasteKg: 3731.6 },
    { month: "Oct-24", wasteKg: 3486.2 },
    { month: "Nov-24", wasteKg: 2456.7 },
    { month: "Dec-24", wasteKg: 3421.8 },
    { month: "Jan-25", wasteKg: 2176.77 },
    { month: "Feb-25", wasteKg: 1874.86 },
    { month: "Mar-25", wasteKg: 1962.05 },
    { month: "Apr-25", wasteKg: 2256.8 },
    { month: "May-25", wasteKg: 2273.6 },
  ],
} as const;
const MONTH_DAYS: Record<string, number> = { Jun: 30, Jul: 31, Aug: 31, Sep: 30, Oct: 31, Nov: 30, Dec: 31, Jan: 31, Feb: 28, Mar: 31, Apr: 30, May: 31 };

/** Figures derived only from the PDF's monthly totals and population. */
export function monthlyBreakdown() {
  const average = WASTE_SOURCE.annualWasteKg / WASTE_SOURCE.months.length;
  return WASTE_SOURCE.months.map((row) => {
    const days = MONTH_DAYS[row.month.slice(0, 3)] ?? 30;
    const dailyKg = row.wasteKg / days;
    return {
      ...row,
      days,
      dailyKg,
      gramsPerPersonDay: (dailyKg / WASTE_SOURCE.population) * 1000,
      shareOfYear: (row.wasteKg / WASTE_SOURCE.annualWasteKg) * 100,
      vsAverage: ((row.wasteKg - average) / average) * 100,
    };
  });
}

export function highestMonths(count = 3) {
  return [...monthlyBreakdown()].sort((a, b) => b.wasteKg - a.wasteKg).slice(0, count);
}

export function lowestMonths(count = 3) {
  return [...monthlyBreakdown()].sort((a, b) => a.wasteKg - b.wasteKg).slice(0, count);
}

export function halfYearTotals() {
  const first = WASTE_SOURCE.months.slice(0, 6).reduce((sum, row) => sum + row.wasteKg, 0);
  const second = WASTE_SOURCE.months.slice(6).reduce((sum, row) => sum + row.wasteKg, 0);
  return { first, second, changePct: ((second - first) / first) * 100 };
}

export const SOURCE_DETAILS = {
  wastePartner: {
    name: "Waste collection partner",
    role: "Food waste collection partner (agreement, section 2.2.2)",
    handles: "Complete collection of solid and liquid food waste from institutional dining facilities",
    use: "Feeding animals, including dogs, cows and cats",
  },
  practices: [
    { title: "Portion control", text: "Portion control in mess and canteen facilities to avoid excessive serving." },
    { title: "Awareness campaigns", text: "Campaigns among students and staff encourage responsible consumption." },
    { title: "Balanced meal planning", text: "Nutritious, balanced menus that satisfy without overproduction." },
    { title: "Monitoring & recording", text: "Food waste is monitored and recorded to enable data-driven decisions." },
    { title: "Composting", text: "Organic waste is diverted to composting units and used as manure for campus gardens." },
    { title: "Bio-gas plant & bins", text: "Bio-gas plant and recycle bins for regulating food waste." },
  ],
  wayForward: [
    "Introduce composting and biogas plants for the small fraction of waste generated.",
    "Expand awareness initiatives so every campus member takes part in waste reduction.",
    "Explore food donation partnerships so surplus edible food reaches communities in need.",
  ],
  sdgs: [
    { code: "SDG 2.1", text: "End hunger and ensure access to safe, nutritious, sufficient food." },
    { code: "SDG 12.3", text: "Halve global per-capita food waste by 2030." },
    { code: "SDG 2.2.2", text: "Measure and reduce food loss and waste across the institution." },
  ],
  benchmark: "Food service establishments often generate over 100–200 g per person per day; the campus reports 7 g.",
  methodology: "Total food waste was measured across all institutional dining facilities, and the total campus population (students, teaching and non-teaching staff, contractual employees) was used to calculate per-capita waste.",
} as const;
