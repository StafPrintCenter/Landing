import logos from "@/assets/logos.json";
import { useDarkMode } from "@/hooks/use-dark-mode";
import { cn } from "@/lib/utils";

export function SpcMobLogo({ className }: { className?: string }) {
  const dark = useDarkMode();
  return (
    <img
      src={dark ? logos.mw : logos.mc}
      alt=""
      aria-hidden="true"
      className={cn("object-contain", className)}
      loading="eager"
      decoding="async"
      fetchPriority="high"
    />
  );
}

export function SpcDeskLogo({ className }: { className?: string }) {
  const dark = useDarkMode();

  return (
    <img
      src={dark ? logos.dw : logos.dc}
      alt="Logo STAF PRINT CENTER"
      className={cn("object-contain", className)}
      loading="eager"
      decoding="async"
      fetchPriority="high"
    />
  );
}


export function Spc3DLogo({ className }: { className?: string }) {
  const dark = useDarkMode();
  return (
    <img
      src={dark ? logos.w3d : logos.c3d}
      alt=""
      aria-hidden="true"
      className={cn("object-contain", className)}
      loading="eager"
      decoding="async"
    />
  );
}