import { MessageCircle, Palette, Sparkles, BadgeCheck } from "lucide-react";

export function ChannelIllustration() {
  return (
    <div role="img" aria-label="Illustration de la chaîne WhatsApp STAF PRINT : design, impressions et conseils de marque" className="relative mx-auto flex aspect-square w-full max-w-120 items-center justify-center">
      <div aria-hidden="true" className="absolute inset-5 rounded-full border border-leaf/15 bg-leaf/5" />
      <div aria-hidden="true" className="absolute inset-12 rounded-full border border-dashed border-leaf/20" />
      <div aria-hidden="true" className="relative w-[68%] -rotate-3 rounded-[2.5rem] border-[7px] border-secondary bg-card p-3 shadow-2xl sm:p-4">
        <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-secondary/20" />
        <div className="flex items-center gap-3 rounded-2xl bg-leaf p-3 text-cream">
          <MessageCircle size={28} className="shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold sm:text-sm">STAF PRINT CENTER</p>
            <p className="mt-0.5 text-[10px] opacity-80 sm:text-xs">Votre dose de créativité</p>
          </div>
          <BadgeCheck size={17} className="ml-auto shrink-0" />
        </div>
        <div className="mt-3 rounded-2xl border border-border bg-background p-3 sm:p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-primary">
            <Palette size={15} /> Lundi · Design
          </div>
          <div className="mt-3 grid aspect-[1.5] grid-cols-3 items-end gap-2 overflow-hidden rounded-xl bg-primary/10 p-3">
            <div className="h-3/4 rounded-t-full bg-primary" />
            <div className="h-full rounded-full bg-accent" />
            <div className="h-2/3 rounded-t-xl bg-leaf" />
          </div>
          <p className="mt-3 text-sm font-bold text-foreground sm:text-base">Des idées qui font la différence.</p>
          <div className="mt-3 h-1.5 w-full rounded-full bg-muted" />
          <div className="mt-2 h-1.5 w-2/3 rounded-full bg-muted" />
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-leaf/10 p-3 text-xs font-semibold text-leaf">
          <Sparkles size={16} /> Design · Print · Marque
        </div>
        <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-secondary/20" />
      </div>
      <div aria-hidden="true" className="absolute right-0 top-[14%] flex h-14 w-14 rotate-12 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-lg sm:h-20 sm:w-20">
        <Palette size={30} />
      </div>
      <div aria-hidden="true" className="absolute bottom-[12%] left-0 flex max-w-[55%] -rotate-6 items-center gap-2 rounded-2xl border border-leaf/15 bg-card px-3 py-3 text-xs font-bold text-leaf shadow-lg sm:px-5 sm:text-sm">
        <MessageCircle size={21} className="shrink-0" /> 3 rendez-vous créatifs
      </div>
    </div>
  );
}