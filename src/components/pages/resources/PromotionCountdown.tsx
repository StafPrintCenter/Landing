import { Clock3 } from "lucide-react";
import { useCountdown } from "@/hooks/use-countdown";

export function PromotionCountdown({ endsAt }: { endsAt: string }) {
  const countdown = useCountdown(endsAt);

  if (!countdown.formatted) return null;

  return (
    <span className="inline-flex items-center gap-1 text-xs text-primary">
      <Clock3 size={12} aria-hidden="true" />
      Fin de la promotion dans {countdown.formatted}
    </span>
  );
}
