import { Calendar, FileText, MessageSquare, RotateCcw, Tag, UserCheck } from "lucide-react";
import { CONTACT_STATUS_COLORS, CONTACT_STATUS_LABELS, type APIContactRequest } from "@/data/contact";

function formatDate(dateStr?: string) {
  if (!dateStr) return "";
  return new Date(dateStr.replace("Z", "")).toLocaleString("fr-FR", {
    dateStyle: "full",
    timeStyle: "medium",
  });
}

interface LookupResultProps {
  result: APIContactRequest;
  onNewSearch: () => void;
}

export function LookupResult({ result, onNewSearch }: LookupResultProps) {
  return (
    <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-border bg-card p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-sm font-semibold text-foreground">{result.ticketNumber}</span>
        <span
          className={[
            "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
            CONTACT_STATUS_COLORS[result.status],
          ].join(" ")}
        >
          {CONTACT_STATUS_LABELS[result.status]}
        </span>
      </div>

      <div className="mt-5 space-y-3.5 border-t border-border pt-4 text-sm">
        <div className="flex items-start gap-2 text-muted-foreground">
          <Tag size={15} className="mt-0.5 shrink-0" />
          <span>
            Service : <span className="font-medium text-foreground">{result.customService ?? result.service}</span>
          </span>
        </div>

        <div className="flex items-start gap-2 text-muted-foreground">
          <Calendar size={15} className="mt-0.5 shrink-0" />
          <span>
            Envoyée le : <span className="font-medium text-foreground">{formatDate(result.createdAt)}</span>
          </span>
        </div>

        {result.handledBy && (
          <div className="flex items-start gap-2 text-muted-foreground">
            <UserCheck size={15} className="mt-0.5 shrink-0" />
            <span>
              Pris en charge par : <span className="font-medium text-foreground">{result.handledBy}</span>
            </span>
          </div>
        )}

        {result.handledAt && (
          <div className="flex items-start gap-2 text-muted-foreground">
            <Calendar size={15} className="mt-0.5 shrink-0" />
            <span>
              Traitée le : <span className="font-medium text-foreground">{formatDate(result.handledAt)}</span>
            </span>
          </div>
        )}

        <div className="flex items-start gap-2 pt-1 text-muted-foreground">
          <MessageSquare size={15} className="mt-0.5 shrink-0" />
          <div>
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">Votre message</span>
            <p className="whitespace-pre-wrap rounded-xl border border-border/60 bg-muted/40 p-3.5 leading-relaxed text-foreground">
              {result.message}
            </p>
          </div>
        </div>

        {result.adminNotes && (
          <div className="flex items-start gap-2 pt-2 text-muted-foreground">
            <FileText size={15} className="mt-0.5 shrink-0 text-primary" />
            <div className="w-full">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-primary">
                Note de l'équipe
              </span>
              <div className="whitespace-pre-wrap rounded-xl border border-primary/20 bg-primary/5 p-3.5 leading-relaxed text-foreground">
                {result.adminNotes}
              </div>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onNewSearch}
        className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold hover:bg-muted"
      >
        <RotateCcw size={16} /> Nouvelle recherche
      </button>
    </div>
  );
}
