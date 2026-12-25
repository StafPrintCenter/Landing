import { useState } from "react";
import { Download, Share2, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { GREETING_MESSAGES, getGreetingText, type GreetingKind } from "@/data/fetes";

export function GreetingCard({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [kind, setKind] = useState<GreetingKind>("noel");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const greeting = GREETING_MESSAGES[kind];

  async function createImage(): Promise<Blob> {
    const canvas = document.createElement("canvas");
    canvas.width = 1080; canvas.height = 1350;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image indisponible");
    const ctx = context;
    await document.fonts.ready;
    const style = getComputedStyle(document.documentElement);
    const color = (name: string) => style.getPropertyValue(name).trim();
    ctx.fillStyle = color("--ink"); ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = color("--sun"); ctx.lineWidth = 2; ctx.strokeRect(50, 50, 980, 1250);
    for (let i = 0; i < 45; i++) {
      ctx.globalAlpha = 0.15 + (i % 4) * 0.1;
      ctx.fillStyle = i % 2 ? color("--clay") : color("--sun");
      ctx.beginPath(); ctx.arc((i * 137 + 80) % 980 + 50, (i * 73) % 280 + 70, i % 3 + 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.textAlign = "center";
    function line(text: string, y: number, size: number, fill: string, bold = false) {
      ctx.font = `${bold ? "700" : "400"} ${size}px ${bold ? "'Space Grotesk'" : "Inter"}, sans-serif`;
      ctx.fillStyle = fill; ctx.fillText(text, 540, y, 880);
    }
    line("STAF PRINT CENTER", 160, 32, color("--cream"), true);
    line("ÉDITION FÊTES · 2026 / 2027", 215, 20, color("--sun"));
    line(recipient.trim() ? `Pour ${recipient.trim()}` : "Pour vous et vos proches", 370, 30, color("--cream"));
    line(greeting.title, 515, 94, color("--sun"), true);
    line(greeting.subtitle, 590, 36, color("--cream"));
    ctx.font = "32px Inter, sans-serif";
    const words = greeting.message.split(" "); let current = ""; let y = 760;
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (ctx.measureText(next).width > 780 && current) { line(current, y, 32, color("--cream")); current = word; y += 52; } else current = next;
    }
    line(current, y, 32, color("--cream"));
    line(sender.trim() ? `De la part de ${sender.trim()}` : "Avec nos meilleurs vœux", 1080, 28, color("--sun"));
    line("Une carte créée avec STAF PRINT CENTER", 1210, 20, color("--cream"));
    line("Porto-Novo · stafprint.com", 1250, 20, color("--cream"));
    return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Image indisponible")), "image/png"));
  }

  function save(blob: Blob) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = "voeux-staf-print-2027.png"; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function download() {
    setBusy(true); setNotice("");
    try { save(await createImage()); setNotice("Votre carte est téléchargée. Vous pouvez l’envoyer sur WhatsApp."); }
    catch { setNotice("Le téléchargement n’a pas abouti. Veuillez réessayer."); }
    finally { setBusy(false); }
  }

  async function share() {
    setBusy(true); setNotice("");
    try {
      const blob = await createImage();
      const file = new File([blob], "voeux-staf-print-2027.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Mes vœux avec STAF PRINT", text: getGreetingText(recipient, sender, kind) });
        setNotice("Carte transmise au menu de partage.");
      } else {
        save(blob);
        setNotice("Carte téléchargée : joignez-la dans WhatsApp. Le bouton ci-dessous prépare votre message.");
      }
    } catch (error) {
      setNotice(error instanceof Error && error.name === "AbortError" ? "Partage annulé. Votre carte reste disponible." : "Le partage n’est pas disponible ici. Téléchargez votre carte pour l’envoyer.");
    } finally { setBusy(false); }
  }

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent data-holiday-dialog className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-3xl p-5 sm:p-8">
      <DialogTitle className="pr-6 font-display text-2xl">Une attention qui vous ressemble.</DialogTitle>
      <DialogDescription>Personnalisez votre carte, puis téléchargez-la ou partagez-la avec vos proches. Vos noms ne sont pas enregistrés.</DialogDescription>
      <div className="grid gap-6 md:grid-cols-2">
        <div data-testid="greeting-preview" className="holiday-card relative flex aspect-4/5 flex-col items-center justify-center overflow-hidden rounded-2xl border border-sun/40 bg-ink px-6 py-8 text-center text-cream">
          <Sparkles className="mb-6 text-sun" size={32} aria-hidden="true" />
          <p className="text-xs font-bold tracking-[0.2em]">STAF PRINT CENTER</p>
          <p className="mt-2 text-[10px] tracking-widest text-sun">ÉDITION FÊTES · 2026 / 2027</p>
          <p className="mt-8 max-w-full wrap-break-word text-sm">{recipient.trim() ? `Pour ${recipient.trim()}` : "Pour vous et vos proches"}</p>
          <p className="mt-5 font-display text-4xl font-bold text-sun sm:text-5xl">{greeting.title}</p>
          <p className="mt-2 text-base">{greeting.subtitle}</p>
          <p className="mt-6 text-sm leading-relaxed text-cream/80">{greeting.message}</p>
          <p className="mt-6 max-w-full wrap-break-word text-sm text-sun">{sender.trim() ? `De la part de ${sender.trim()}` : "Avec nos meilleurs vœux"}</p>
          <p className="mt-8 text-[10px] text-cream/60">Créée avec STAF PRINT CENTER · stafprint.com</p>
        </div>
        <div className="flex flex-col justify-center gap-5">
          <label className="text-sm font-medium">Pour qui ?<input className="input mt-2" value={recipient} onChange={(e) => setRecipient(e.target.value)} maxLength={50} placeholder="Prénom ou nom de l’entreprise" /></label>
          <label className="text-sm font-medium">Votre signature<input className="input mt-2" value={sender} onChange={(e) => setSender(e.target.value)} maxLength={50} placeholder="Votre prénom ou votre entreprise" /></label>
          <fieldset><legend className="mb-2 text-sm font-medium">Votre message</legend><div className="grid gap-2">{(Object.keys(GREETING_MESSAGES) as GreetingKind[]).map((value) => <label key={value} className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 text-sm"><input type="radio" name="greeting-kind" checked={kind === value} onChange={() => setKind(value)} />{GREETING_MESSAGES[value].label}</label>)}</div></fieldset>
          <button disabled={busy} onClick={download} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50"><Download size={18} />{busy ? "Préparation…" : "Télécharger ma carte"}</button>
          <button disabled={busy} onClick={share} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold disabled:opacity-50"><Share2 size={18} />Partager ma carte</button>
          <p role="status" className="text-sm text-muted-foreground">{notice}</p>
          {notice.startsWith("Carte téléchargée") && <a href={`https://wa.me/?text=${encodeURIComponent(getGreetingText(recipient, sender, kind))}`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary underline">Préparer mon message WhatsApp</a>}
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}