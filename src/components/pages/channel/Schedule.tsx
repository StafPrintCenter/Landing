import { CalendarDays, Image, Palette, Sparkles } from "lucide-react";
import { CHANNEL_SCHEDULE } from "@/data/channel";

const SCHEDULE_ICONS = [Palette, Image, Sparkles] as const;

export function ChannelSchedule() {
  return (
    <section
      aria-labelledby="programme-chaine"
      className="bg-muted/50 border-y border-border/50"
    >
      <div className="container-x mx-auto max-w-4xl py-24">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <CalendarDays aria-hidden="true" className="text-primary" size={24} />
            <h2 id="programme-chaine" className="text-xl font-bold sm:text-2xl">
              Votre rendez-vous créatif
            </h2>
          </div>
          <ul className="mt-6 divide-y divide-border">
            {CHANNEL_SCHEDULE.map((item, index) => {
              const Icon = SCHEDULE_ICONS[index] ?? Sparkles;
              return (
                <li key={item.day} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon aria-hidden="true" size={21} />
                  </span>
                  <p className="text-base leading-6">
                    <strong className="font-display font-bold text-foreground">{item.day}</strong>
                    <span className="text-muted-foreground"> - {item.text}</span>
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
