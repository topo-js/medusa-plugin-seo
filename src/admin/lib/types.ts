export type Seo = {
  id: string;
  title: string | null;
  description: string | null;
  canonical_url: string | null;
  noindex: boolean;
  nofollow: boolean;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  structured_data: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
};

export type SeoInput = Partial<Omit<Seo, "id" | "created_at" | "updated_at">>;

export type SeoResponse = { seo: Seo | null };

// The admin route segment of each linked entity: /admin/<resources>/:id/seo.
export type SeoResources = "products" | "product-categories" | "collections";

// What the storefront shows when a field is empty, also used by the preview.
export type SeoFallback = {
  title: string;
  description?: string | null;
  image?: string | null;
  // Storefront path of the page, e.g. "/products/shirt".
  path: string;
};
