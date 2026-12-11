import { HeartHandshake, Leaf, Target, TrendingDown } from "lucide-react";
import { halfYearTotals, highestMonths, lowestMonths, monthlyBreakdown, SOURCE_DETAILS, WASTE_SOURCE } from "@/lib/waste-source";

const n = (value: number, digits = 2) => value.toLocaleString("en-IN", { maximumFractionDigits: digits });

export function MonthlyDetailTable() {
  return <section className="mb-5 overflow-hidden rounded-md border border-border/80 bg-card">
    <div className="border-b border-border/60 px-4 py-3.5"><h2 className="text-sm font-semibold">Month-by-month breakdown</h2><p className="mt-1 text-[10px] text-muted-foreground">Calculated from the PDF monthly totals ÷ days in month ÷ {n(WASTE_SOURCE.population)} people</p></div>
    <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-xs"><thead><tr className="text-[10px] text-muted-foreground"><th className="px-4 py-2.5 font-medium">MONTH</th><th className="px-3 py-2.5 text-right font-medium">TOTAL (KG)</th><th className="px-3 py-2.5 text-right font-medium">DAYS</th><th className="px-3 py-2.5 text-right font-medium">KG / DAY</th><th className="px-3 py-2.5 text-right font-medium">G / PERSON / DAY</th><th className="px-3 py-2.5 text-right font-medium">SHARE OF YEAR</th><th className="px-4 py-2.5 text-right font-medium">VS MONTHLY AVG</th></tr></thead>
      <tbody>{monthlyBreakdown().map((row) => <tr key={row.month} className="border-t border-border/60"><td className="px-4 py-2.5 font-medium">{row.month}</td><td className="px-3 py-2.5 text-right tabular-nums">{n(row.wasteKg)}</td><td className="px-3 py-2.5 text-right tabular-nums">{row.days}</td><td className="px-3 py-2.5 text-right tabular-nums">{n(row.dailyKg)}</td><td className="px-3 py-2.5 text-right tabular-nums">{n(row.gramsPerPersonDay, 1)}</td><td className="px-3 py-2.5 text-right tabular-nums">{n(row.shareOfYear, 1)}%</td><td className={`px-4 py-2.5 text-right tabular-nums ${row.vsAverage > 0 ? "text-destructive" : "text-primary"}`}>{row.vsAverage > 0 ? "+" : ""}{n(row.vsAverage, 1)}%</td></tr>)}</tbody></table></div>
  </section>;
}

export function MonthRanking({ kind }: { kind: "highest" | "lowest" }) {
  const rows = kind === "highest" ? highestMonths() : lowestMonths();
  return <section className="overflow-hidden rounded-md border border-border/80 bg-card"><div className="border-b border-border/60 px-4 py-3.5"><h2 className="text-sm font-semibold">{kind === "highest" ? "Highest-waste months" : "Lowest-waste months"}</h2><p className="mt-1 text-[10px] text-muted-foreground">Source PDF · monthly audit</p></div>
    {rows.map((row) => <div key={row.month} className="flex items-center justify-between gap-3 border-b border-border/50 px-4 py-3 last:border-0"><div><p className="text-xs font-medium">{row.month}</p><p className="mt-1 text-[10px] text-muted-foreground">{n(row.dailyKg)} kg/day · {n(row.gramsPerPersonDay, 1)} g/person/day</p></div><span className="shrink-0 text-xs font-semibold tabular-nums">{n(row.wasteKg)} kg</span></div>)}
  </section>;
}

export function SourceSuggestion() {
  const top = highestMonths(1)[0];
  const half = halfYearTotals();
  return <section className="rounded-md border border-primary/20 bg-accent/40 p-4 sm:p-5"><div className="flex gap-3"><TrendingDown className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><div><h2 className="text-sm font-semibold">What the audit shows</h2><p className="mt-2 text-xs leading-5 text-muted-foreground">Waste fell from {n(half.first)} kg (Jun–Nov 2024) to {n(half.second)} kg (Dec 2024–May 2025), a {n(Math.abs(half.changePct), 1)}% drop. {top ? `${top.month} was the peak at ${n(top.wasteKg)} kg — a useful month to review portions and batch sizes.` : ""}</p><p className="mt-3 text-[10px] font-medium text-primary">Calculated from the PDF monthly totals</p></div></div></section>;
}

export function SourcePractices() {
  const d = SOURCE_DETAILS;
  return <section className="mb-5 grid gap-4 xl:grid-cols-3">
    <article className="rounded-md border border-border/80 bg-card p-4 sm:p-5"><h2 className="flex items-center gap-2 text-sm font-semibold"><Leaf className="h-4 w-4 text-primary" />Campus practices</h2><ul className="mt-3 space-y-2.5">{d.practices.map((p) => <li key={p.title} className="text-xs"><span className="font-medium">{p.title}.</span> <span className="text-muted-foreground">{p.text}</span></li>)}</ul></article>
    <article className="rounded-md border border-border/80 bg-card p-4 sm:p-5"><h2 className="flex items-center gap-2 text-sm font-semibold"><Target className="h-4 w-4 text-primary" />SDG contribution</h2><ul className="mt-3 space-y-2.5">{d.sdgs.map((s) => <li key={s.code} className="text-xs"><span className="font-medium">{s.code}:</span> <span className="text-muted-foreground">{s.text}</span></li>)}</ul><p className="mt-3 border-t border-border pt-3 text-[11px] leading-5 text-muted-foreground">{d.benchmark}</p></article>
    <article className="rounded-md border border-border/80 bg-card p-4 sm:p-5"><h2 className="text-sm font-semibold">Way forward</h2><ol className="mt-3 list-decimal space-y-2.5 pl-4 text-xs text-muted-foreground">{d.wayForward.map((w) => <li key={w}>{w}</li>)}</ol><p className="mt-3 border-t border-border pt-3 text-[11px] leading-5 text-muted-foreground"><span className="font-medium text-foreground">Methodology:</span> {d.methodology}</p></article>
  </section>;
}

export function WastePartnerCard() {
  const p = SOURCE_DETAILS.wastePartner;
  return <section className="mb-5 rounded-md border border-border/80 bg-card p-4 sm:p-5"><div className="flex items-start gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground"><HeartHandshake className="h-4 w-4" /></div><div className="min-w-0"><h2 className="text-sm font-semibold">Food waste collection agreement</h2><p className="mt-1 text-[10px] text-muted-foreground">{p.role}</p><dl className="mt-3 grid gap-3 text-xs sm:grid-cols-3"><div><dt className="text-[10px] text-muted-foreground">Collects</dt><dd className="mt-1">{p.handles}</dd></div><div><dt className="text-[10px] text-muted-foreground">Used for</dt><dd className="mt-1">{p.use}</dd></div><div><dt className="text-[10px] text-muted-foreground">Quantity collected</dt><dd className="mt-1">Covers all campus food waste — {n(WASTE_SOURCE.annualWasteKg)} kg in 2024–25 (no separate per-pickup weights in the PDF)</dd></div></dl></div></div></section>;
}
