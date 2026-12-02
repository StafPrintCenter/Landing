import type { SearchType } from "@/data/categories";

export type PublicSearchBackendType =
  | "article"
  | "category"
  | "service"
  | "project"
  | "resource"
  | "faq"
  | "testimonial"
  | "ecosystem_site"
  | "job_offer"
  | "announcement"
  | "training";

export type PublicSearchApiResult = {
  type: PublicSearchBackendType;
  label: string;
  id: string;
  title: string;
  description: string;
  href: string;
};

export type PublicSearchMeta = {
  query: string;
  count: number;
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
};

export type PublicSearchResponse = {
  data: PublicSearchApiResult[];
  meta: PublicSearchMeta;
};

export type PublicSearchParams = {
  query: string;
  type?: SearchType | "all";
  page?: number;
  perPage?: number;
};
