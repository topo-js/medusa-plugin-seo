// Storefront entry: @topo-js/medusa-plugin-seo/storefront.
// Turns the `seo` of a product, category, collection or any linked record
// (GET /store/products?fields=+seo.*) into page metadata and JSON-LD, with
// fallbacks to the record's own fields. The metadata object has the shape of
// Next.js `Metadata`, so `generateMetadata` can return it as is; other
// frameworks read the same fields. It imports no backend code, so it is safe
// in a browser bundle.

import { SEO_LIMITS } from "../utils/seo-limits";

export { SEO_LIMITS };

// The seo object the store API returns (all fields optional).
export type StoreSeo = {
  id?: string;
  title?: string | null;
  description?: string | null;
  canonical_url?: string | null;
  noindex?: boolean | null;
  nofollow?: boolean | null;
  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;
  structured_data?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
};

// What the page has when the editor left a field empty.
export type SeoFallback = {
  // The record's title: product.title, category.name, collection.title.
  title: string;
  // Plain text or HTML (tags are removed), e.g. product.description.
  description?: string | null;
  // Absolute image URL, e.g. product.thumbnail.
  image?: string | null;
  // The page's own URL: absolute, or a path resolved against `origin`.
  url?: string | null;
};

export type BuildSeoMetadataOptions = {
  // Site origin, "https://shop.example.com", to make paths absolute.
  origin?: string;
  // Open Graph type: "website" (default) or "article".
  type?: "website" | "article";
  // Cut fallback descriptions at this length (default SEO_LIMITS.description.recommended).
  descriptionLength?: number;
};

export type SeoMetadata = {
  title: string;
  description?: string;
  alternates?: { canonical: string };
  robots?: { index: boolean; follow: boolean };
  openGraph: {
    title: string;
    description?: string;
    url?: string;
    type: "website" | "article";
    images?: { url: string }[];
  };
  twitter: {
    card: "summary" | "summary_large_image";
    title: string;
    description?: string;
    images?: string[];
  };
};

const present = (value?: string | null) => {
  const trimmed = value?.trim();

  return trimmed ? trimmed : undefined;
};

// One line of plain text, cut at a word with "…" when longer than `max`.
export const plainText = (text?: string | null, max?: number) => {
  const plain = (text ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    // A removed inline tag must not leave a space before punctuation.
    .replace(/ ([,.;:!?])/g, "$1")
    .trim();

  if (!plain) {
    return undefined;
  }

  if (!max || plain.length <= max) {
    return plain;
  }

  const cut = plain.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");

  return `${(space > 0 ? cut.slice(0, space) : cut).replace(/[\s,.;:]+$/, "")}…`;
};

// Absolute URL of a path ("/products/shirt") or of an absolute URL as is.
export const absoluteUrl = (url: string, origin?: string) => {
  if (/^https?:\/\//.test(url) || !origin) {
    return url;
  }

  return new URL(url, `${origin.replace(/\/$/, "")}/`).toString();
};

// Page metadata from the SEO and its fallbacks:
// title: seo.title || fallback.title
// description: seo.description || fallback.description (plain text, cut)
// canonical: seo.canonical_url || fallback.url
// robots: only when noindex or nofollow is set
// Open Graph and Twitter: og_* || the values above, og_image || fallback.image
export const buildSeoMetadata = (
  seo: StoreSeo | null | undefined,
  fallback: SeoFallback,
  options: BuildSeoMetadataOptions = {},
): SeoMetadata => {
  const { origin, type = "website" } = options;
  const length =
    options.descriptionLength ?? SEO_LIMITS.description.recommended;

  const title = present(seo?.title) ?? fallback.title;
  const description =
    present(seo?.description) ?? plainText(fallback.description, length);

  const canonicalSource = present(seo?.canonical_url) ?? present(fallback.url);
  const canonical = canonicalSource
    ? absoluteUrl(canonicalSource, origin)
    : undefined;

  const imageSource = present(seo?.og_image) ?? present(fallback.image);
  const image = imageSource ? absoluteUrl(imageSource, origin) : undefined;

  const ogTitle = present(seo?.og_title) ?? title;
  const ogDescription = present(seo?.og_description) ?? description;

  const metadata: SeoMetadata = {
    title,
    openGraph: { title: ogTitle, type },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: ogTitle,
    },
  };

  if (description) {
    metadata.description = description;
  }

  if (ogDescription) {
    metadata.openGraph.description = ogDescription;
    metadata.twitter.description = ogDescription;
  }

  if (canonical) {
    metadata.alternates = { canonical };
    metadata.openGraph.url = canonical;
  }

  if (image) {
    metadata.openGraph.images = [{ url: image }];
    metadata.twitter.images = [image];
  }

  if (seo?.noindex || seo?.nofollow) {
    metadata.robots = { index: !seo.noindex, follow: !seo.nofollow };
  }

  return metadata;
};

// The robots meta content, for frameworks without a metadata object:
// "noindex, nofollow", or undefined when the page is indexable and followable.
export const seoRobots = (seo: StoreSeo | null | undefined) => {
  const directives = [
    seo?.noindex && "noindex",
    seo?.nofollow && "nofollow",
  ].filter(Boolean);

  return directives.length ? directives.join(", ") : undefined;
};

// The editor's JSON-LD as the text of a <script type="application/ld+json">,
// with "@context" added when missing and "<" escaped so it can't close the tag.
// Undefined when the SEO has none.
export const seoJsonLd = (seo: StoreSeo | null | undefined) => {
  const data = seo?.structured_data;

  if (!data || typeof data !== "object" || !Object.keys(data).length) {
    return undefined;
  }

  const withContext =
    "@context" in data ? data : { "@context": "https://schema.org", ...data };

  return JSON.stringify(withContext).replace(/</g, "\\u003c");
};
