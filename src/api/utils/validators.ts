import type { AdditionalData } from "@medusajs/framework/types";
import { z } from "@medusajs/framework/zod";
import { WithAdditionalData } from "@medusajs/medusa/api/utils/validators";
import { SEO_LIMITS } from "../../utils/seo-limits";

// Shared by POST /admin/products/:id/seo, /admin/product-categories/:id/seo and
// /admin/collections/:id/seo.

const text = (max: number) => z.string().trim().max(max).nullish();

// An absolute http(s) URL or a path ("/products/shirt") the storefront resolves.
const url = z
  .string()
  .trim()
  .max(SEO_LIMITS.url.max)
  .refine((value) => /^https?:\/\/\S+$/.test(value) || /^\/\S*$/.test(value), {
    message: "Use an absolute URL (https://...) or a path starting with /",
  })
  .nullish();

export const UpsertSeoSchema = z.object({
  title: text(SEO_LIMITS.title.max),
  description: text(SEO_LIMITS.description.max),
  canonical_url: url,
  noindex: z.boolean().optional(),
  nofollow: z.boolean().optional(),
  og_title: text(SEO_LIMITS.og_title.max),
  og_description: text(SEO_LIMITS.og_description.max),
  og_image: url,
  structured_data: z.record(z.string(), z.unknown()).nullish(),
  metadata: z.record(z.string(), z.unknown()).nullish(),
});

// Accept `additional_data`, like core's POST /admin/products. Projects validate
// it with `additionalDataValidator` in their middlewares and read it in the
// `seoUpserted` workflow hook.
export const PostAdminUpsertSeoSchema = WithAdditionalData(UpsertSeoSchema);

export type PostAdminUpsertSeoSchemaType = z.infer<typeof UpsertSeoSchema> &
  AdditionalData;
