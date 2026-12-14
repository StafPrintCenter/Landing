import { useQuery } from "@tanstack/react-query";
import { BarChart3, Download, Eye, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { BaseModal, ModalHeader } from "@/components/modal";
import type { ResourceActivityMetric } from "@/data/resources";
import { fetchPublicResourceState } from "@/stores/useResourcesStore";
import { Link } from "@tanstack/react-router";

interface ResourceStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const formatCount = (value: number) => new Intl.NumberFormat("fr-FR").format(value);

function ActivityCard({
  metric,
  label,
  icon: Icon,
}: {
  metric: ResourceActivityMetric;
  label: string;
  icon: typeof Eye;
}) {
  const TrendIcon =
    metric.trend.direction === "up"
      ? TrendingUp
      : metric.trend.direction === "down"
        ? TrendingDown
        : Minus;
  const change =
    metric.trend.change > 0
      ? `+${formatCount(metric.trend.change)}`
      : formatCount(metric.trend.change);
  const trendLabel =
    metric.trend.percentage === null
      ? change
      : `${change} (${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(metric.trend.percentage)} %)`;

  return (
    <section className="min-w-0 rounded-xl border border-border bg-background p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon size={16} className="text-primary" />
        {label}
      </h3>
      <p className="mt-3 font-display text-3xl font-bold">{formatCount(metric.total)}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {formatCount(metric.thisWeek)} cette semaine
      </p>
      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
        <TrendIcon size={14} aria-hidden="true" />
        {trendLabel} vs semaine précédente
      </p>

      <h4 className="mt-5 border-t border-border pt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Top de la semaine
      </h4>
      {metric.top.length > 0 ? (
        <ol className="mt-2 space-y-2">
          {metric.top.map((resource, index) => (
            <li
              key={resource.slug}
              className="flex items-start gap-2 rounded-lg border border-border p-2 text-sm"
            >
              <span className="w-4 shrink-0 text-xs text-muted-foreground">{index + 1}.</span>
              <div className="min-w-0 flex-1">
                <Link
                  to="/tools/ressources/$slug"
                  params={{ slug: resource.slug }}
                  title={resource.name}
                  className="block truncate text-foreground transition-colors hover:text-primary"
                >
                  {resource.name}
                </Link>
                <span
                  className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    resource.isPaid ? "bg-accent text-accent-foreground" : "bg-leaf text-cream"
                  }`}
                >
                  {resource.isPaid ? "Payante" : "Gratuite"}
                </span>
              </div>
              <span className="shrink-0 font-semibold tabular-nums">
                {formatCount(resource.count)}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">
          Aucune activité enregistrée cette semaine.
        </p>
      )}
    </section>
  );
}

export function ResourceStatsModal({ isOpen, onClose }: ResourceStatsModalProps) {
  const query = useQuery({
    queryKey: ["resources", "public-state"],
    queryFn: fetchPublicResourceState,
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClassName="max-w-3xl"
      panelClassName="max-h-[90dvh] overflow-y-auto"
    >
      <div className="p-5 sm:p-6">
        <ModalHeader title="Statistiques des ressources" icon={BarChart3} onClose={onClose} />
        <p className="mt-1 text-sm text-muted-foreground">
          Activité globale et évolution par rapport à la semaine précédente.
        </p>

        {query.isLoading ? (
          <p className="py-10 text-center text-sm text-muted-foreground" role="status">
            Chargement des statistiques…
          </p>
        ) : query.isError ? (
          <div className="py-8 text-center">
            <p className="text-sm text-destructive" role="alert">
              {query.error instanceof Error
                ? query.error.message
                : "Impossible de récupérer les statistiques des ressources."}
            </p>
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="mt-4 cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Réessayer
            </button>
          </div>
        ) : query.data ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <ActivityCard metric={query.data.views} label="Vues" icon={Eye} />
            <ActivityCard metric={query.data.downloads} label="Téléchargements" icon={Download} />
          </div>
        ) : null}
      </div>
    </BaseModal>
  );
}
