import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Gift, Pause, Play, Snowflake, Sparkles, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { HOLIDAY, HOLIDAY_END, HOLIDAY_SESSION_KEY, isHolidayActive } from "@/data/fetes";
import { GreetingCard } from "./GreetingCard";

export function HolidayExperience() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [active, setActive] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [snow, setSnow] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [banner, setBanner] = useState(true);
  const [card, setCard] = useState(false);
  const [reduced, setReduced] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() { setReduced(motion.matches); if (motion.matches) { setSnow(false); setConfetti(false); } }
    sync(); motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const enabled = isHolidayActive(new Date(), pathname);
    setActive(enabled);
    if (!enabled) { setWelcome(false); setCard(false); return; }
    try {
      const state = window.sessionStorage.getItem(HOLIDAY_SESSION_KEY);
      setWelcome(state === null);
      setBanner(!window.sessionStorage.getItem(`${HOLIDAY_SESSION_KEY}-banner`));
      setSnow(state === "snow" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch { setWelcome(true); }
    // The campaign also ends in a tab left open overnight. Check without a background service.
    const timer = window.setInterval(() => {
      if (Date.now() >= Date.parse(HOLIDAY_END)) { setActive(false); setWelcome(false); setCard(false); }
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [pathname]);

  useEffect(() => {
    const el = bannerRef.current;
    if (!active || !banner || !el) { document.documentElement.style.removeProperty("--holiday-banner-height"); return; }
    function resize() { if (el) document.documentElement.style.setProperty("--holiday-banner-height", `${el.getBoundingClientRect().height}px`); }
    resize(); const observer = new ResizeObserver(resize); observer.observe(el);
    return () => { observer.disconnect(); document.documentElement.style.removeProperty("--holiday-banner-height"); };
  }, [active, banner]);

  useEffect(() => {
    if (!confetti) return;
    const timer = window.setTimeout(() => setConfetti(false), 2400);
    return () => window.clearTimeout(timer);
  }, [confetti]);

  function remember(value: string) { try { window.sessionStorage.setItem(HOLIDAY_SESSION_KEY, value); } catch { /* The experience still works without storage. */ } }
  function agree() { setWelcome(false); setSnow(!reduced); setConfetti(!reduced); remember(reduced ? "seen" : "snow"); }
  function dismiss() { setWelcome(false); remember("seen"); }
  function toggleSnow() { const value = !snow; setSnow(value); remember(value ? "snow" : "seen"); }
  function hideBanner() { setBanner(false); try { window.sessionStorage.setItem(`${HOLIDAY_SESSION_KEY}-banner`, "closed"); } catch { /* Optional preference. */ } }

  if (!active) return null;
  return <>
    {banner && <div ref={bannerRef} data-testid="holiday-banner" className="fixed inset-x-0 top-0 z-40 border-b border-sun/20 bg-ink text-cream">
      <div className="container-x flex flex-wrap items-center justify-center gap-x-4 gap-y-2 py-2.5 pr-12 text-center text-xs sm:text-sm">
        <span className="inline-flex items-center gap-2"><Sparkles size={15} className="shrink-0 text-sun" aria-hidden="true" />{HOLIDAY.banner}</span>
        <button onClick={() => setCard(true)} className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-sun underline underline-offset-4"><Gift size={14} />Créer ma carte de vœux</button>
        {!reduced && <button onClick={toggleSnow} className="inline-flex cursor-pointer items-center gap-1.5 text-cream/80">{snow ? <Pause size={12} /> : <Play size={12} />}{snow ? "Arrêter la neige" : "Activer la neige"}</button>}
      </div>
      <button onClick={hideBanner} aria-label="Fermer le bandeau de fêtes" className="absolute right-2 top-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full hover:bg-cream/10"><X size={15} /></button>
    </div>}
    {snow && !reduced && <div data-testid="holiday-snow" aria-hidden="true" className="holiday-snow pointer-events-none fixed inset-0 z-30 overflow-hidden">{Array.from({ length: 32 }, (_, i) => {
      const flake = i % 3 === 0;
      const size = flake ? 18 + i % 7 : 6 + i % 7;
      return <span key={i} className={flake ? "holiday-snowflake" : "holiday-snowball"} style={{ left: `${2 + (i * 43) % 94}%`, width: `${size}px`, height: `${size}px`, opacity: flake ? 0.55 : 0.4 + i % 3 * 0.1, "--snow-drift": `${i % 2 === 0 ? 30 : -30}px`, animationDuration: `${18 + i % 11}s`, animationDelay: `${-((i * 7.3) % (18 + i % 11))}s` } as CSSProperties}>{flake && <Snowflake size={size} strokeWidth={1.6} />}</span>;
    })}</div>}
    {snow && !banner && !reduced && <button onClick={toggleSnow} className="fixed bottom-5 left-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs text-foreground shadow-sm"><Pause size={12} />Arrêter la neige</button>}
    {confetti && <div data-testid="holiday-confetti" aria-hidden="true" className="pointer-events-none fixed inset-0 z-60 overflow-hidden">{Array.from({ length: 42 }, (_, i) => <span key={i} className="holiday-confetti" style={{ "--confetti-x": `${((i * 47) % 100 - 50) * 1.8}vw`, "--confetti-turn": `${i * 51}deg`, backgroundColor: `var(--${i % 3 === 0 ? "sun" : i % 3 === 1 ? "clay" : "leaf"})`, animationDelay: `${i % 5 * 0.04}s` } as CSSProperties} />)}</div>}
    <Dialog open={welcome} onOpenChange={(open) => { if (!open) dismiss(); }}>
      <DialogContent data-holiday-dialog className="holiday-welcome max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border-sun/25 p-8 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/15 text-primary"><Gift size={32} aria-hidden="true" /></div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Un mot de notre équipe</p>
        <DialogTitle className="font-display text-3xl leading-tight sm:text-4xl">{HOLIDAY.title}</DialogTitle>
        <DialogDescription className="text-base leading-relaxed">{HOLIDAY.welcome}</DialogDescription>
        <p className="text-xs text-muted-foreground">{HOLIDAY.signature}</p>
        <button onClick={agree} className="mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground"><Sparkles size={18} />D’accord, joyeuses fêtes !</button>
        <button onClick={() => { dismiss(); setCard(true); }} className="cursor-pointer text-sm font-medium text-primary underline underline-offset-4">Je crée aussi ma carte de vœux</button>
        <span className="inline-flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground"><Snowflake size={12} />{reduced ? "Vos préférences de mouvement réduit sont respectées." : "Une touche de neige, que vous pouvez arrêter à tout moment."}</span>
      </DialogContent>
    </Dialog>
    <GreetingCard open={card} onOpenChange={setCard} />
  </>;
}