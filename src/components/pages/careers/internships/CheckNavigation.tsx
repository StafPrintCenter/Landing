import { ArrowLeft, Home } from "lucide-react";
import { Link } from "@tanstack/react-router";

interface CheckNavigationProps {
  onReset: () => void;
}

export function CheckNavigation({ onReset }: CheckNavigationProps) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
      <button
        type="button"
        onClick={onReset}
        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={14} /> Effectuer une autre recherche
      </button>
      <span className="text-muted-foreground/40">•</span>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <Home size={14} /> Retour à l'accueil
      </Link>
    </div>
  );
}
