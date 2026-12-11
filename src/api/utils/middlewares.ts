import {
  type MedusaNextFunction,
  type MedusaRequest,
  type MedusaResponse,
  type MiddlewareRoute,
  validateAndTransformBody,
} from "@medusajs/framework/http";
import { PostAdminUpsertSeoSchema } from "./validators";

export const adminSeoRoutesMiddlewares = (
  resources: string,
): MiddlewareRoute[] => [
  {
    method: ["POST"],
    matcher: `/admin/${resources}/:id/seo`,
    middlewares: [validateAndTransformBody(PostAdminUpsertSeoSchema)],
  },
];

const SEO_FIELDS = [
  "id",
  "title",
  "description",
  "canonical_url",
  "noindex",
  "nofollow",
  "og_title",
  "og_description",
  "og_image",
  "structured_data",
  "metadata",
];

// The store routes of products, categories and collections only return the
// fields they allow, each by its full path. This adds "seo" (for seo.*) and each
// of its fields, so ?fields=+seo.* and ?fields=+seo.title work:
// GET /store/products?fields=+seo.*
const STORE_ALLOWED = ["seo", ...SEO_FIELDS.map((field) => `seo.${field}`)];

const allowSeoField = (
  req: MedusaRequest,
  _res: MedusaResponse,
  next: MedusaNextFunction,
) => {
  req.allowed = [...(req.allowed ?? []), ...STORE_ALLOWED];

  return next();
};

export const storeSeoRoutesMiddlewares = (
  resources: string,
): MiddlewareRoute[] => [
  {
    // A wildcard matcher: Medusa sorts wildcards before static paths, so this
    // runs ahead of the core query validator, which reads req.allowed.
    method: ["GET"],
    matcher: `/store/${resources}*`,
    middlewares: [allowSeoField],
  },
];
