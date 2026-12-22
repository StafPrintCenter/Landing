import { ArrowRight, LockKeyhole } from "lucide-react";
import { SITE } from "@/data/site";
import { ChannelButton } from "./ChannelButton";

export function ChannelClosing() {
  return (
    <section className="container-x mx-auto max-w-3xl py-10 text-center sm:py-14">
      <p className="text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
        <strong className="font-display font-bold text-foreground">{SITE.name}</strong>, studio
        créatif de Porto-Novo depuis 2019 : impression, design, sites web et formations.
      </p>
      <div className="mx-auto mt-6 flex max-w-xl items-start justify-center gap-3 rounded-2xl bg-muted p-4 text-left sm:items-center sm:text-center">
        <LockKeyhole aria-hidden="true" size={21} className="mt-0.5 shrink-0 text-leaf sm:mt-0" />
        <p className="text-sm leading-6 text-muted-foreground">
          <strong className="font-semibold text-foreground">
            Pas de spam : 3 publications par semaine.
          </strong>{" "}
          Votre numéro reste privé.
        </p>
      </div>
      <div className="mt-8 flex justify-center">
        <ChannelButton location="bottom" />
      </div>
      <a
        href={SITE.whatsappLink}
        rel="noopener"
        className="mt-7 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 transition hover:text-primary"
      >
        Besoin d’un devis ?
        <ArrowRight aria-hidden="true" size={15} />
      </a>
    </section>
  );
}
