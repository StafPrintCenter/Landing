import { createFileRoute } from "@tanstack/react-router";
import type { } from "@tanstack/react-start";
import { fetchPublicServices } from "@/stores/useServicesStore";
import { fetchPublicFormations } from "@/stores/useTrainingsStore";
import { fetchPublicArticles } from "@/stores/useArticlesStore";
import { fetchPublicJobOffers } from "@/stores/useJobsStore";
import { fetchPublicResources } from "@/stores/useResourcesStore";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

// Formate une date ISO au format YYYY-MM-DD sans inventer de date de modification.
const formatDate = (dateStr?: string | null): string | undefined => {
  if (!dateStr) return undefined;
  try {
    const parsed = new Date(dateStr);
    return isNaN(parsed.getTime()) ? undefined : parsed.toISOString().split("T")[0];
  } catch {
    return undefined;
  }
};

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // 1. Récupération dynamique de l'origine depuis la requête du serveur
        const origin = new URL(request.url).origin;

        // 2. Pages statiques de base
        const entries: SitemapEntry[] = [
          { path: "/", lastmod: "2026-11-27", changefreq: "weekly", priority: "1.0" },
          { path: "/about", lastmod: "2026-11-26", changefreq: "monthly", priority: "0.7" },
          { path: "/services", lastmod: "2026-11-27", changefreq: "weekly", priority: "0.8" },
          { path: "/projects", lastmod: "2026-11-27", changefreq: "weekly", priority: "0.8" },
          { path: "/trainings", lastmod: "2026-11-27", changefreq: "weekly", priority: "0.8" },
          { path: "/articles", lastmod: "2026-11-27", changefreq: "weekly", priority: "0.8" },
          { path: "/faqs", lastmod: "2026-11-27", changefreq: "weekly", priority: "0.7" },
          { path: "/careers/offers", lastmod: "2026-12-15", changefreq: "weekly", priority: "0.7" },
          { path: "/ressources", lastmod: "2026-12-23", changefreq: "weekly", priority: "0.8" },
          { path: "/appointment", lastmod: "2026-12-17", changefreq: "yearly", priority: "0.2" },
          { path: "/ecosystem", lastmod: "2026-12-17", changefreq: "weekly", priority: "0.6" },
          { path: "/legal/mentions", lastmod: "2026-12-15", changefreq: "weekly", priority: "0.2" },
          { path: "/legal/cgv", lastmod: "2026-12-26", changefreq: "weekly", priority: "0.2" },
          { path: "/legal/privacy", lastmod: "2026-12-15", changefreq: "weekly", priority: "0.2" },
          { path: "/ethique", lastmod: "2026-11-26", changefreq: "weekly", priority: "0.2" },
          { path: "/status", lastmod: "2026-11-26", changefreq: "weekly", priority: "0.2" },
          { path: "/channel", lastmod: "2026-12-26", changefreq: "monthly", priority: "0.7" },
        ];

        // 3. Appel aux APIs publiques avec tolérance de panne
        try {
          const [servicesRes, formationsRes, articlesRes, jobsRes, resourcesRes] = await Promise.all([
            fetchPublicServices({ perPage: 500 }).catch(() => ({ data: [] })),
            fetchPublicFormations({ perPage: 500 }).catch(() => ({ data: [] })),
            fetchPublicArticles({ perPage: 500 }).catch(() => ({ data: [] })),
            fetchPublicJobOffers({ perPage: 500 }).catch(() => ({ data: [] })),
            fetchPublicResources({ perPage: 500 }).catch(() => ({ data: [] })),
          ]);

          // Services
          for (const s of servicesRes.data) {
            entries.push({
              path: `/services/${s.slug}`,
              lastmod: formatDate(s.updatedAt),
              changefreq: "monthly",
              priority: "0.7",
            });
          }

          // Formations
          for (const f of formationsRes.data) {
            entries.push({
              path: `/trainings/${f.id}`,
              lastmod: formatDate(f.updatedAt),
              changefreq: "weekly",
              priority: "0.7",
            });
          }

          // Articles
          for (const a of articlesRes.data) {
            entries.push({
              path: `/articles/${a.slug}`,
              lastmod: formatDate(a.updatedAt ?? a.date),
              changefreq: "weekly",
              priority: "0.6",
            });
          }

          // Offres d'emploi
          for (const j of jobsRes.data) {
            const jobPath = j.slug.startsWith("/") ? j.slug : `/${j.slug}`;
            entries.push({
              path: `/careers/offers${jobPath}`,
              lastmod: formatDate(j.updatedAt ?? j.createdAt),
              changefreq: "monthly",
              priority: "0.6",
            });
          }

          // Ressources
          for (const r of resourcesRes.data) {
            entries.push({
              path: `/ressources/${r.slug}`,
              lastmod: formatDate(r.updatedAt),
              changefreq: "weekly",
              priority: "0.7",
            });
          }

        } catch {
          // Ignorer les erreurs d'API pour continuer de servir le sitemap des pages statiques
        }

        // 4. Génération XML
        const urls = entries.map((e) => {
          const cleanPath = e.path.startsWith("/") ? e.path : `/${e.path}`;
          const fullUrl = `${origin}${cleanPath}`;

          return [
            `  <url>`,
            `    <loc>${fullUrl}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ].filter(Boolean).join("\n");
        });

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
