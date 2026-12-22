import { ArrowRight } from "lucide-react";
import { SITE } from "@/data/site";
import { trackChannelJoin, type ChannelButtonLocation } from "@/lib/channel-tracking";
import { WhatsAppIcon } from "@/components/site/icons";

export function ChannelButton({ location }: { location: ChannelButtonLocation }) {
  return (
    <a
      href={SITE.whatsappChannel}
      rel="noopener"
      onClick={() => trackChannelJoin(location)}
      className="group inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-leaf px-7 py-4 text-center font-display text-base font-bold text-cream shadow-lg transition hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-leaf sm:w-auto"
    >
      <WhatsAppIcon aria-hidden="true" size={22} />
      Rejoindre la chaîne
      <ArrowRight
        aria-hidden="true"
        size={19}
        className="transition-transform group-hover:translate-x-1"
      />
    </a>
  );
}
