import { useEffect, useMemo, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  FileCheck2,
  HeartHandshake,
  PackageCheck,
  QrCode,
  ShieldCheck,
  Truck,
  Upload,
  Users,
  Utensils,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { csvForRecords, type Donation, type DonationStatus } from "@/lib/foodwise";
import {
  advanceDonation,
  calculateRedistributionImpact,
  donationCertificateHtml,
  donationQrPayload,
  donationStatusLabel,
  donationTimeline,
  donationVerificationCode,
  getDonationAlert,
  nextDonationStatus,
  restoreSampleDonations,
  SAMPLE_DONATION_STORAGE_KEY,
  SAMPLE_DONATIONS,
  verifyDonationCollection,
} from "@/lib/donations";

export function DonationHistoryPage({ donations, onUpdate }: { donations: Donation[]; onUpdate: (donation: Donation) => void }) {
  const [sampleDonations, setSampleDonations] = useState<Donation[]>(SAMPLE_DONATIONS);
  const [samplesHydrated, setSamplesHydrated] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [now, setNow] = useState<Date | null>(null);
  const [verificationId, setVerificationId] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationMessage, setVerificationMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SAMPLE_DONATION_STORAGE_KEY);
      if (saved) setSampleDonations(restoreSampleDonations(JSON.parse(saved)));
    } catch {
      setNotice("Saved sample updates could not be loaded. The original sample records are shown.");
    }
    setSamplesHydrated(true);
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!samplesHydrated) return;
    try {
      window.localStorage.setItem(SAMPLE_DONATION_STORAGE_KEY, JSON.stringify(sampleDonations));
    } catch {
      setNotice("This browser could not save the latest sample donation change. Try a smaller delivery photo.");
    }
  }, [sampleDonations, samplesHydrated]);

  const rows = useMemo(
    () => [...donations, ...sampleDonations].sort((a, b) => b.preparedAt.localeCompare(a.preparedAt)),
    [donations, sampleDonations],
  );
  const impact = useMemo(() => calculateRedistributionImpact(rows), [rows]);
  const selected = rows.find((item) => item.id === selectedId);
  const alerts = now ? rows.map((donation) => ({ donation, alert: getDonationAlert(donation, now) })).filter((item) => item.alert !== null) : [];

  const saveDonation = (next: Donation, message: string) => {
    if (next.demo) {
      setSampleDonations((current) => current.map((item) => item.id === next.id ? next : item));
    } else {
      onUpdate(next);
    }
    setNotice(message);
  };

  const verify = (event: FormEvent) => {
    event.preventDefault();
    const donation = rows.find((item) => item.id.toLowerCase() === verificationId.trim().toLowerCase());
    if (!donation) {
      setVerificationMessage({ ok: false, text: "No donation matches that ID. Check the ID shown with the QR code." });
      return;
    }
    if (donation.verifiedAt || donation.status === "Collected" || donation.status === "Delivered") {
      setVerificationMessage({ ok: true, text: `${donation.id} has already been verified for collection.` });
      return;
    }
    const verified = verifyDonationCollection(donation, verificationCode, new Date().toISOString());
    if (!verified) {
      setVerificationMessage({ ok: false, text: donation.status === "Available" ? "Claim this donation before verifying collection." : "Verification failed. Check the code and confirm the donation is claimed or scheduled for pickup." });
      return;
    }
    saveDonation(verified, `${donation.id} verified and marked collected.`);
    setVerificationMessage({ ok: true, text: `${donation.id} verified successfully. Collection is now confirmed.` });
    setVerificationCode("");
  };

  const openVerification = (donation: Donation) => {
    setVerificationId(donation.id);
    setVerificationCode("");
    setVerificationMessage(null);
    document.getElementById("donation-verification")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const downloadCsv = () => {
    const blob = new Blob([csvForRecords({ meals: [], donations: rows }, false)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "foodwise-donation-history.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return <>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-1.5 text-[10px] font-semibold tracking-[0.12em] text-primary">REDISTRIBUTION RECORDS</p>
        <h1 className="text-2xl font-semibold tracking-normal sm:text-[28px]">Donation history</h1>
        <p className="mt-1.5 max-w-2xl text-xs leading-5 text-muted-foreground sm:text-sm">Track every handoff from listing to verified delivery, with donation impact kept separate from meal-waste measurements.</p>
      </div>
      <Button variant="outline" onClick={downloadCsv}><Download /> Download CSV</Button>
    </div>

    <div className="mb-4 flex items-start gap-2.5 rounded-md border border-primary/20 bg-accent/50 px-3.5 py-3 text-[11px] leading-5">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <p><span className="font-semibold">Prototype coordinator controls.</span> Status changes, verification and delivery proof are saved in this browser. Six invented records are labelled <span className="font-semibold">Sample</span>; none changes the PDF audit or meal-waste totals.</p>
    </div>
    {notice && <p role="status" className="mb-4 rounded-md border border-primary/25 bg-primary/10 px-3.5 py-2.5 text-xs text-primary">{notice}</p>}

    <section aria-labelledby="rescue-impact-title" className="mb-5">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div><h2 id="rescue-impact-title" className="text-sm font-semibold">Food rescue impact</h2><p className="mt-1 text-[10px] text-muted-foreground">Calculated from the records below · delivered donations only for meals and people estimates</p></div>
        <span className="text-[10px] text-muted-foreground">{rows.length} records · {donations.length} saved + {sampleDonations.length} samples</span>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <ImpactCard title="Food redistributed" value={formatNumber(impact.redistributedKg)} unit="kg" note="Delivered kilograms; portions excluded" icon={HeartHandshake} />
        <ImpactCard title="Completed donations" value={String(impact.completedDonations)} note="Records confirmed delivered" icon={BadgeCheck} tone="cool" />
        <ImpactCard title="Estimated meals" value={formatNumber(impact.estimatedMeals)} note="0.4 kg or 1 portion per meal" icon={Utensils} tone="warm" />
        <ImpactCard title="People supported" value={formatNumber(impact.peopleSupported)} note="Estimate: 3 meals per person" icon={Users} tone="neutral" />
        <ImpactCard title="Food saved" value={formatNumber(impact.foodSavedKg)} unit="kg" note="Collected or delivered kilograms" icon={PackageCheck} />
      </div>
    </section>

    <section id="donation-verification" className="mb-5 scroll-mt-24 rounded-md border border-border/80 bg-card p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr] lg:items-center">
        <div>
          <div className="flex items-center gap-2"><QrCode className="h-4 w-4 text-primary" /><h2 className="text-sm font-semibold">QR collection verification</h2></div>
          <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">Open a donation to display its unique QR code. A receiver can scan that code with a QR reader, then enter its donation ID and verification code here to confirm collection.</p>
          <form onSubmit={verify} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <label className="text-[10px] font-medium">Donation ID<Input aria-label="Verification donation ID" className="mt-1.5 bg-background" placeholder="e.g. FW-SAMPLE-1004" value={verificationId} onChange={(event) => setVerificationId(event.target.value)} required /></label>
            <label className="text-[10px] font-medium">Verification code<Input aria-label="Donation verification code" className="mt-1.5 bg-background" placeholder="Code shown below QR" value={verificationCode} onChange={(event) => setVerificationCode(event.target.value)} required /></label>
            <Button type="submit" className="self-end"><BadgeCheck /> Verify collection</Button>
          </form>
          {verificationMessage && <p role="status" className={`mt-3 rounded-md border px-3 py-2 text-[11px] ${verificationMessage.ok ? "border-primary/25 bg-primary/10 text-primary" : "border-destructive/30 bg-destructive/10 text-destructive"}`}>{verificationMessage.text}</p>}
        </div>
        <div className="rounded-md border border-primary/20 bg-accent/35 p-3.5 text-[11px] leading-5 text-muted-foreground">
          <p className="font-semibold text-foreground">What verification changes</p>
          <p className="mt-1">A valid code moves a claimed or pickup-scheduled donation to <span className="font-medium text-foreground">Collected</span>, records the exact time, and marks the QR verification complete.</p>
        </div>
      </div>
    </section>

    {alerts.length > 0 && <section aria-labelledby="donation-alerts-title" className="mb-5 overflow-hidden rounded-md border border-border/80 bg-card">
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3"><AlertTriangle className="h-4 w-4 text-chart-2" /><h2 id="donation-alerts-title" className="text-sm font-semibold">Expiry & delay alerts</h2><span className="ml-auto text-[10px] text-muted-foreground">{alerts.length} needing attention</span></div>
      <div className="grid gap-px bg-border/60 md:grid-cols-2 xl:grid-cols-3">{alerts.map(({ donation, alert }) => <button type="button" key={donation.id} onClick={() => setSelectedId(donation.id)} className="flex items-start gap-3 bg-card p-3.5 text-left hover:bg-accent/40">
        <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md ${alert!.tone === "urgent" ? "bg-destructive/10 text-destructive" : "bg-chart-2/15 text-chart-2"}`}><AlertTriangle className="h-3.5 w-3.5" /></span>
        <span className="min-w-0"><span className="flex flex-wrap items-center gap-2 text-xs font-semibold">{alert!.label}<span className="font-normal text-muted-foreground">{donation.id}</span></span><span className="mt-1 block text-[10px] leading-4 text-muted-foreground">{donation.foodName} · {alert!.detail}</span></span>
      </button>)}</div>
      <p className="border-t border-border/60 px-4 py-2.5 text-[10px] text-muted-foreground">Delivery is flagged delayed 4 hours after collection. Expiry warnings begin 6 hours before the safe-use deadline.</p>
    </section>}

    <section className="overflow-hidden rounded-md border border-border/80 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-3.5"><div><h2 className="text-sm font-semibold">Advanced donation records</h2><p className="mt-1 text-[10px] text-muted-foreground">Showing {rows.length} · select a record to manage its complete journey</p></div><span className="text-[10px] text-muted-foreground">CSV includes saved and sample records</span></div>
      {rows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[1240px] text-left text-xs">
        <thead><tr className="bg-muted/35 text-[9px] text-muted-foreground"><TableHead>DONATION ID / FOOD</TableHead><TableHead>DONOR</TableHead><TableHead>RECEIVER</TableHead><TableHead>CATEGORY</TableHead><TableHead>QUANTITY</TableHead><TableHead>DONATION DATE</TableHead><TableHead>COLLECTION DATE</TableHead><TableHead>DELIVERY STATUS</TableHead><TableHead>EXPIRY DATE</TableHead><TableHead>VERIFICATION</TableHead><TableHead>ACTION</TableHead></tr></thead>
        <tbody>{rows.map((item) => {
          const alert = now ? getDonationAlert(item, now) : null;
          return <tr key={item.id} className={`border-t border-border/60 ${alert?.tone === "urgent" ? "bg-destructive/5" : alert ? "bg-chart-2/5" : ""}`}>
            <td className="max-w-[190px] px-3 py-3"><button type="button" className="text-left font-medium text-primary hover:underline" onClick={() => setSelectedId(item.id)}>{item.id}</button><div className="mt-1 truncate text-[10px] text-muted-foreground">{item.foodName}</div><div className="mt-1 text-[9px] font-medium text-muted-foreground">{item.demo ? "SAMPLE DATA" : "SAVED RECORD"}</div></td>
            <TableCell>{item.donor}</TableCell><TableCell>{item.receiver || "Not assigned"}</TableCell><TableCell>{item.category}</TableCell><TableCell><span className="font-medium tabular-nums">{formatNumber(item.quantity)} {item.unit}</span></TableCell>
            <TableCell>{formatDate(item.preparedAt)}</TableCell><TableCell>{item.collectedAt ? formatDateTime(item.collectedAt) : "—"}</TableCell>
            <td className="px-3 py-3"><JourneyBadge status={item.status} />{alert && <div className={`mt-1.5 flex items-center gap-1 text-[9px] font-medium ${alert.tone === "urgent" ? "text-destructive" : "text-chart-2"}`}><AlertTriangle className="h-3 w-3" />{alert.label}</div>}</td>
            <TableCell>{formatDateTime(item.deadline)}</TableCell>
            <td className="px-3 py-3">{item.verifiedAt ? <span className="inline-flex items-center gap-1 text-[10px] font-medium text-primary"><CheckCircle2 className="h-3.5 w-3.5" />Verified</span> : <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px]" disabled={item.status === "Expired" || item.status === "Cancelled" || item.status === "Delivered"} onClick={() => openVerification(item)}>Verify</Button>}</td>
            <td className="px-3 py-3"><Button variant="outline" size="sm" className="h-7 px-2 text-[10px]" onClick={() => setSelectedId(item.id)}>Journey <ChevronRight /></Button></td>
          </tr>;
        })}</tbody>
      </table></div> : <div className="p-5"><div className="rounded-md border border-dashed border-border px-5 py-10 text-center"><h3 className="text-sm font-semibold">No donation records yet</h3><p className="mt-1 text-xs text-muted-foreground">Listed surplus food appears here as soon as it is added.</p></div></div>}
    </section>

    <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelectedId(null); }}>
      {selected && <DonationDetail key={`${selected.id}-${selected.status}-${selected.deliveredAt ?? ""}`} donation={selected} onSave={saveDonation} onVerify={() => { setSelectedId(null); openVerification(selected); }} />}
    </Dialog>
  </>;
}

function DonationDetail({ donation, onSave, onVerify }: { donation: Donation; onSave: (donation: Donation, message: string) => void; onVerify: () => void }) {
  const [receiverName, setReceiverName] = useState(donation.receiver || "Prototype receiver");
  const [deliveryAt, setDeliveryAt] = useState(toLocalDateTimeInput(donation.deliveredAt) || currentLocalDateTime());
  const [deliveryConfirmed, setDeliveryConfirmed] = useState(Boolean(donation.deliveryConfirmedBy));
  const [proofPhoto, setProofPhoto] = useState(donation.deliveryProofPhoto ?? "");
  const [proofName, setProofName] = useState(donation.deliveryProofName ?? "");
  const [formError, setFormError] = useState("");
  const next = nextDonationStatus(donation.status);
  const timeline = donationTimeline(donation);

  const advance = () => {
    if (!next || next === "Delivered") return;
    if (next === "Claimed" && !receiverName.trim()) {
      setFormError("Enter the receiver name before claiming this donation.");
      return;
    }
    const updated = advanceDonation(donation, next, new Date().toISOString(), receiverName.trim());
    if (updated) {
      onSave(updated, `${donation.id} moved to ${donationStatusLabel(next)}.`);
      setFormError("");
    }
  };

  const uploadProof = async (file: File | undefined) => {
    setFormError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Choose an image file for delivery proof.");
      return;
    }
    if (file.size > 1_000_000) {
      setFormError("Choose an image smaller than 1 MB so this browser can save it reliably.");
      return;
    }
    try {
      setProofPhoto(await readFileAsDataUrl(file));
      setProofName(file.name);
    } catch {
      setFormError("The photograph could not be read. Try another image.");
    }
  };

  const confirmDelivery = (event: FormEvent) => {
    event.preventDefault();
    if (!deliveryAt || !receiverName.trim() || !deliveryConfirmed) {
      setFormError("Enter the delivery time and receiver, then confirm receipt.");
      return;
    }
    const deliveredAt = new Date(deliveryAt).toISOString();
    const updated = advanceDonation(donation, "Delivered", deliveredAt, receiverName.trim());
    if (!updated) {
      setFormError("This donation must be collected before delivery can be confirmed.");
      return;
    }
    onSave({ ...updated, deliveryConfirmedBy: receiverName.trim(), ...(proofPhoto ? { deliveryProofPhoto: proofPhoto, deliveryProofName: proofName } : {}) }, `${donation.id} delivered with receiver confirmation.`);
  };

  const downloadCertificate = () => {
    const html = donationCertificateHtml(donation);
    if (!html) return;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `foodwise-certificate-${donation.id}.html`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto p-4 sm:p-6">
    <DialogHeader className="pr-8">
      <div className="flex flex-wrap items-center gap-2"><DialogTitle className="text-lg">{donation.foodName}</DialogTitle><JourneyBadge status={donation.status} /></div>
      <DialogDescription className="text-xs">{donation.id} · {donation.donor} · {formatNumber(donation.quantity)} {donation.unit} {donation.demo ? "· Sample data" : ""}</DialogDescription>
    </DialogHeader>

    <div className="grid gap-5 md:grid-cols-[1fr_230px]">
      <section className="rounded-md border border-border/70 p-4">
        <h3 className="flex items-center gap-2 text-xs font-semibold"><Clock3 className="h-4 w-4 text-primary" /> Donation journey</h3>
        <div className="mt-4">{timeline.map((event, index) => <div key={event.status} className="relative flex gap-3 pb-5 last:pb-0">
          {index < timeline.length - 1 && <span className={`absolute left-[11px] top-6 h-[calc(100%-12px)] w-px ${event.reached ? "bg-primary/40" : "bg-border"}`} />}
          <span className={`relative z-10 grid h-[23px] w-[23px] shrink-0 place-items-center rounded-full border ${event.reached ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground"}`}>{event.reached ? <Check className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />}</span>
          <div><p className={`text-xs font-medium ${event.reached ? "text-foreground" : "text-muted-foreground"}`}>{donationStatusLabel(event.status)}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{event.at ? formatDateTime(event.at) : event.reached ? "Timestamp not recorded" : "Pending"}</p></div>
        </div>)}</div>
      </section>
      <section className="rounded-md border border-border/70 p-4 text-center">
        <h3 className="flex items-center justify-center gap-2 text-xs font-semibold"><QrCode className="h-4 w-4 text-primary" /> Collection QR</h3>
        <DonationQr donation={donation} />
        <p className="mt-2 break-all text-[10px] font-semibold">{donation.id}</p>
        <p className="mt-1 break-all rounded-sm bg-muted px-2 py-1 font-mono text-[10px]">{donationVerificationCode(donation)}</p>
        <p className={`mt-2 inline-flex items-center gap-1 text-[10px] font-medium ${donation.verifiedAt ? "text-primary" : "text-muted-foreground"}`}>{donation.verifiedAt ? <CheckCircle2 className="h-3 w-3" /> : <Clock3 className="h-3 w-3" />}{donation.verifiedAt ? `Verified ${formatDateTime(donation.verifiedAt)}` : "Not QR verified"}</p>
        {!donation.verifiedAt && donation.status !== "Delivered" && donation.status !== "Expired" && donation.status !== "Cancelled" && <Button variant="outline" size="sm" className="mt-3 w-full" onClick={onVerify}>Enter scanned code</Button>}
      </section>
    </div>

    <section className="grid gap-3 rounded-md border border-border/70 p-4 text-[11px] sm:grid-cols-2">
      <Detail label="Receiver" value={donation.receiver || "Not assigned"} /><Detail label="Food category" value={donation.category} /><Detail label="Prepared" value={formatDateTime(donation.preparedAt)} /><Detail label="Safe-use deadline" value={formatDateTime(donation.deadline)} /><Detail label="Pickup location" value={donation.location} /><Detail label="Storage" value={donation.storage} />
    </section>

    {(donation.deliveryConfirmedBy || donation.deliveryProofPhoto) && <section className="rounded-md border border-primary/25 bg-primary/5 p-4">
      <h3 className="flex items-center gap-2 text-xs font-semibold"><FileCheck2 className="h-4 w-4 text-primary" /> Proof of delivery</h3>
      <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_180px]"><div className="space-y-2 text-[11px]"><p><span className="text-muted-foreground">Receiver confirmation:</span> <span className="font-medium">{donation.deliveryConfirmedBy || donation.receiver}</span></p><p><span className="text-muted-foreground">Delivered:</span> <span className="font-medium">{donation.deliveredAt ? formatDateTime(donation.deliveredAt) : "—"}</span></p>{donation.deliveryProofName && <p><span className="text-muted-foreground">Photograph:</span> {donation.deliveryProofName}</p>}</div>{donation.deliveryProofPhoto && <img src={donation.deliveryProofPhoto} alt={`Delivery confirmation for ${donation.id}`} className="h-32 w-full rounded-md border border-border object-cover" />}</div>
    </section>}

    {next && <section className="rounded-md border border-border/70 bg-muted/25 p-4">
      <h3 className="flex items-center gap-2 text-xs font-semibold"><ShieldCheck className="h-4 w-4 text-primary" /> Coordinator update</h3>
      {next !== "Delivered" ? <div className="mt-3 flex flex-wrap items-end gap-3"><label className="min-w-[220px] flex-1 text-[10px] font-medium">Receiver name<Input aria-label="Journey receiver name" className="mt-1.5 bg-background" value={receiverName} onChange={(event) => setReceiverName(event.target.value)} /></label><Button onClick={advance}>{next === "Collected" ? <PackageCheck /> : next === "Pickup Scheduled" ? <CalendarClock /> : <HeartHandshake />}Mark {donationStatusLabel(next)}</Button></div> : <form onSubmit={confirmDelivery} className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-[10px] font-medium">Receiver confirmation name<Input aria-label="Delivery receiver name" className="mt-1.5 bg-background" value={receiverName} onChange={(event) => setReceiverName(event.target.value)} required /></label>
        <label className="text-[10px] font-medium">Delivery date & time<Input aria-label="Delivery date and time" type="datetime-local" className="mt-1.5 bg-background" value={deliveryAt} onChange={(event) => setDeliveryAt(event.target.value)} required /></label>
        <label className="text-[10px] font-medium sm:col-span-2">Delivery confirmation photograph <span className="font-normal text-muted-foreground">(optional, up to 1 MB)</span><span className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-input bg-background px-3 py-4 text-muted-foreground"><Upload className="h-4 w-4" />{proofName || "Choose a photograph"}<Input aria-label="Delivery confirmation photograph" type="file" accept="image/*" className="sr-only" onChange={(event) => void uploadProof(event.target.files?.[0])} /></span></label>
        <label className="flex cursor-pointer items-start gap-2.5 sm:col-span-2"><Checkbox checked={deliveryConfirmed} onCheckedChange={(checked) => setDeliveryConfirmed(checked === true)} aria-label="Receiver confirmed delivery" /><span className="text-[11px] leading-5">The receiver confirms that this donation was delivered at the recorded date and time.</span></label>
        <Button type="submit" className="sm:col-span-2 sm:justify-self-end"><Truck /> Confirm delivered</Button>
      </form>}
      {formError && <p role="alert" className="mt-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">{formError}</p>}
    </section>}

    {donation.status === "Delivered" && <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/25 bg-accent/40 p-4"><div><h3 className="text-xs font-semibold">Digital donation certificate</h3><p className="mt-1 text-[10px] text-muted-foreground">Download the completed donor, receiver, quantity and delivery record.</p></div><Button onClick={downloadCertificate}><Download /> Download certificate</Button></div>}
  </DialogContent>;
}

function DonationQr({ donation }: { donation: Donation }) {
  const [source, setSource] = useState("");
  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(donationQrPayload(donation), { width: 180, margin: 1 }).then((url) => { if (active) setSource(url); }).catch(() => { if (active) setSource(""); });
    return () => { active = false; };
  }, [donation]);
  return <div className="mx-auto mt-3 grid h-[164px] w-[164px] place-items-center rounded-md border border-border bg-card p-2">{source ? <img src={source} alt={`QR verification code for donation ${donation.id}`} className="h-full w-full" /> : <QrCode className="h-8 w-8 text-muted-foreground" />}</div>;
}

function ImpactCard({ title, value, unit, note, icon: Icon, tone = "primary" }: { title: string; value: string; unit?: string; note: string; icon: typeof HeartHandshake; tone?: "primary" | "warm" | "cool" | "neutral" }) {
  const toneClass = tone === "warm" ? "bg-chart-2/15 text-chart-2" : tone === "cool" ? "bg-chart-3/15 text-chart-3" : tone === "neutral" ? "bg-secondary text-secondary-foreground" : "bg-primary/10 text-primary";
  return <section className="min-w-0 rounded-md border border-border/80 bg-card p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-[11px] font-medium text-muted-foreground">{title}</h3><div className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${toneClass}`}><Icon className="h-4 w-4" /></div></div><div className="mt-3 flex items-baseline gap-1.5"><span className="text-[25px] font-semibold tabular-nums">{value}</span>{unit && <span className="text-xs text-muted-foreground">{unit}</span>}</div><p className="mt-1 text-[10px] leading-4 text-muted-foreground">{note}</p></section>;
}

function JourneyBadge({ status }: { status: DonationStatus }) {
  const style = status === "Delivered" || status === "Collected" ? "border-primary/25 bg-primary/10 text-primary" : status === "Claimed" || status === "Pickup Scheduled" ? "border-chart-2/40 bg-chart-2/15 text-foreground" : status === "Expired" || status === "Cancelled" ? "border-destructive/30 bg-destructive/10 text-destructive" : "border-chart-3/25 bg-chart-3/10 text-chart-3";
  return <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-sm border px-1.5 py-0.5 text-[9px] font-medium ${style}`}>{(status === "Collected" || status === "Delivered") && <Check className="mr-1 h-2.5 w-2.5" />}{donationStatusLabel(status)}</span>;
}

function TableHead({ children }: { children: React.ReactNode }) {
  return <th className="whitespace-nowrap px-3 py-3 font-medium">{children}</th>;
}

function TableCell({ children }: { children: React.ReactNode }) {
  return <td className="max-w-[150px] whitespace-nowrap px-3 py-3 text-[11px] text-muted-foreground">{children}</td>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <p><span className="block text-[9px] uppercase tracking-wide text-muted-foreground">{label}</span><span className="mt-1 block font-medium">{value}</span></p>;
}

function formatNumber(value: number) {
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function formatDate(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.valueOf()) ? value : parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatDateTime(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.valueOf()) ? value : parsed.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function currentLocalDateTime() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function toLocalDateTimeInput(value?: string) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.valueOf())) return "";
  return new Date(parsed.getTime() - parsed.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Invalid image data"));
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}
