import { FileText } from "lucide-react";
import { WASTE_SOURCE } from "@/lib/waste-source";

const number = (value: number) => value.toLocaleString("en-IN", { maximumFractionDigits: 2 });

export function WasteSourcePanel() {
  const maximum = Math.max(...WASTE_SOURCE.months.map((row) => row.wasteKg));
  return <section className="mb-6" aria-label="Campus food waste data source">
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
      <div><h2 className="flex items-center gap-2 text-base font-semibold"><FileText className="h-4 w-4 text-primary" />Campus food waste · 2024–25</h2><p className="mt-1 text-xs text-muted-foreground">Source: data_source.pdf, pages 2–3 · {WASTE_SOURCE.period}</p></div>
    </div>
    <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
      {[
        { label: "Annual campus waste", value: number(WASTE_SOURCE.annualWasteKg), unit: "kg", note: "12 monthly audit totals" },
        { label: "Average daily waste", value: "90.41", unit: "kg/day", note: "Reported annual daily average" },
        { label: "Campus population", value: number(WASTE_SOURCE.population), unit: "people", note: "Students, staff and contractual employees" },
        { label: "Waste per person", value: "7", unit: "g/day", note: "2.56 kg/person/year · reported findings" },
      ].map((metric) => <article key={metric.label} className="min-w-0 rounded-md border border-border bg-card p-4"><h3 className="text-xs text-muted-foreground">{metric.label}</h3><p className="mt-3 flex flex-wrap items-baseline gap-1.5"><span className="text-2xl font-semibold tabular-nums">{metric.value}</span><span className="text-xs text-muted-foreground">{metric.unit}</span></p><p className="mt-1 text-[11px] leading-4 text-muted-foreground">{metric.note}</p></article>)}
    </div>
    <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
      <div className="min-w-0"><h3 className="mb-3 text-sm font-semibold">Monthly food waste</h3><div className="space-y-2.5" role="img" aria-label="Monthly campus food waste from June 2024 to May 2025 in kilograms">{WASTE_SOURCE.months.map((row) => <div key={row.month} className="grid grid-cols-[48px_minmax(0,1fr)_84px] items-center gap-2 text-[11px]"><span className="text-muted-foreground">{row.month}</span><div className="h-3 overflow-hidden rounded-sm bg-muted"><div className="h-full bg-chart-2" style={{ width: `${row.wasteKg / maximum * 100}%` }} /></div><span className="text-right tabular-nums">{number(row.wasteKg)} kg</span></div>)}</div></div>
      <div className="min-w-0"><h3 className="mb-3 text-sm font-semibold">Monthly audit records</h3><table className="w-full text-left text-xs"><thead className="text-muted-foreground"><tr className="border-b border-border"><th className="py-2 font-medium">Month</th><th className="py-2 text-right font-medium">Total waste (kg)</th></tr></thead><tbody>{WASTE_SOURCE.months.map((row) => <tr key={row.month} className="border-b border-border/50"><td className="py-1.5">{row.month}</td><td className="py-1.5 text-right tabular-nums">{number(row.wasteKg)}</td></tr>)}</tbody><tfoot><tr className="font-semibold"><td className="pt-2">Total</td><td className="pt-2 text-right tabular-nums">{number(WASTE_SOURCE.annualWasteKg)}</td></tr></tfoot></table></div>
    </div>
    <p className="mt-4 border-t border-border pt-3 text-[11px] leading-5 text-muted-foreground">Monthly campus totals are not individual meal records. Prepared and consumed weights, menus, attendance by meal, and donation quantities are not provided. The PDF findings report 7 g/person/day; its conclusion says 9 g. The figures above follow the findings and monthly table.</p>
  </section>;
}