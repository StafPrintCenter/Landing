import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Clock, BarChart3, ArrowRight, Users, MapPin, Calendar } from "lucide-react";
import {
  formatDate,
  formatTrainingPrice,
  getThemeColor,
  type APIFormation,
} from "@/data/trainings";

interface FormationCardProps {
  formation: APIFormation;
  onRegister: () => void;
}

export function FormationHomeCard({ formation: f, onRegister }: FormationCardProps) {
  const isFull = f.seatsRemaining !== null && f.seatsRemaining <= 0;
  const isOpen = f.enrollmentStatus === "open";
  const discount = f.discountPercentage ?? 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Bordure supérieure aux couleurs de la formation */}
      <div
        className="h-2 w-full shrink-0"
        style={{ backgroundColor: f.coverColor || "var(--primary)" }}
      />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <span
            className={[
              "rounded-full border px-3 py-0.5 text-xs font-semibold uppercase tracking-wider",
              getThemeColor(f.theme),
            ].join(" ")}
          >
            {f.theme}
          </span>
          <div className="text-right">
            <span className="font-display text-xl font-bold text-primary">
              {formatTrainingPrice(f.price)}
            </span>
            {discount > 0 && f.originalPrice != null && (
              <div className="mt-1 flex items-center justify-end gap-2">
                <span className="text-xs text-muted-foreground line-through">
                  {f.originalPrice.toLocaleString("fr-FR")} FCFA
                </span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                  -{discount}%
                </span>
              </div>
            )}
          </div>
        </div>

        <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-foreground">
          {f.title}
        </h3>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed flex-1">{f.short}</p>

        {/* Badges de métadonnées */}
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1 bg-muted px-2.5 py-1 rounded-md">
            <Clock size={13} /> {f.duration}
          </span>
          <span className="inline-flex items-center gap-1 bg-muted px-2.5 py-1 rounded-md">
            <BarChart3 size={13} /> {f.level}
          </span>
          {f.location && (
            <span className="inline-flex items-center gap-1 bg-muted px-2.5 py-1 rounded-md">
              <MapPin size={13} /> {f.location}
            </span>
          )}
          {f.seatsRemaining !== null && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md ${
                isFull ? "bg-destructive/10 text-destructive font-semibold" : "bg-muted"
              }`}
            >
              <Users size={13} />
              {isFull
                ? "Complet"
                : `${f.seatsRemaining} place${f.seatsRemaining > 1 ? "s" : ""} restante${f.seatsRemaining > 1 ? "s" : ""}`}
            </span>
          )}
        </div>

        {/* Dates de début et fin de formation */}
        {f.startDate && f.endDate && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
            <Calendar size={13} className="text-primary shrink-0" />
            <span>
              Du {formatDate(f.startDate)} au {formatDate(f.endDate)}
            </span>
          </div>
        )}

        {/* Objectifs clés */}
        <ul className="mt-5 space-y-2 text-sm text-foreground/80">
          {f.objectives.slice(0, 4).map((o) => (
            <li key={o} className="flex gap-2 items-start">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />
              <span className="leading-snug">{o}</span>
            </li>
          ))}
        </ul>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-2 pt-4 border-t border-border/40">
          <Link
            to="/trainings/$id"
            params={{ id: f.id }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold hover:bg-muted transition"
          >
            Voir détails <ArrowRight size={14} />
          </Link>

          <button
            onClick={onRegister}
            disabled={isFull || !isOpen}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition shadow-sm ${
              isFull || !isOpen
                ? "bg-muted text-muted-foreground cursor-not-allowed"
                : "bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
            }`}
          >
            {isFull ? "Complet" : !isOpen ? "Clôturé" : "S'inscrire"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
