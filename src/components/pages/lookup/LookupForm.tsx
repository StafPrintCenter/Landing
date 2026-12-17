import type { FormEvent } from "react";
import { AlertCircle, Loader2, Mail, Search, Ticket } from "lucide-react";

export type LookupState = "idle" | "loading" | "found" | "not-found" | "error";

interface LookupFormProps {
  email: string;
  ticketNumber: string;
  state: LookupState;
  onEmailChange: (value: string) => void;
  onTicketNumberChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function LookupForm({
  email,
  ticketNumber,
  state,
  onEmailChange,
  onTicketNumberChange,
  onSubmit,
}: LookupFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto mt-10 max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6 md:p-8"
    >
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Adresse email</span>
        <div className="relative flex items-center">
          <Mail size={16} className="absolute left-3 text-muted-foreground" />
          <input
            type="email"
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
            required
            className="input w-full pl-10"
            placeholder="vous@exemple.com"
          />
        </div>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Numéro de ticket</span>
        <div className="relative flex items-center">
          <Ticket size={16} className="absolute left-3 text-muted-foreground" />
          <input
            type="text"
            value={ticketNumber}
            onChange={(event) => onTicketNumberChange(event.target.value)}
            required
            className="input w-full pl-10 font-mono"
            placeholder="SPC-YYYYMMJJ_HHMMSS-XYZ0"
          />
        </div>
      </label>

      <button
        type="submit"
        disabled={state === "loading"}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
      >
        {state === "loading" ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Recherche...
          </>
        ) : (
          <>
            <Search size={16} /> Rechercher
          </>
        )}
      </button>

      {state === "not-found" && (
        <div className="flex items-start gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>Aucune demande ne correspond à cette adresse email et à ce numéro de ticket. Vérifiez ces informations et réessayez.</p>
        </div>
      )}

      {state === "error" && (
        <div className="flex items-start gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>Une erreur est survenue lors de la recherche. Merci de réessayer dans quelques instants.</p>
        </div>
      )}
    </form>
  );
}
