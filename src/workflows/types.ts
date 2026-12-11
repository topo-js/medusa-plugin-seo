// The SEO fields a workflow writes. Omitted fields keep their value on update;
// null clears them.
export type SeoInput = {
  title?: string | null;
  description?: string | null;
  canonical_url?: string | null;
  noindex?: boolean;
  nofollow?: boolean;
  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;
  structured_data?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
};

// The record an SEO belongs to.
// `entity` is the query.graph entity ("product", "product_category",
// "product_collection", "brand"...), `entity_id` its id.
// `module` is the module that owns the entity, needed only for entities this
// plugin doesn't link itself and whose module name differs from the entity
// (entity "post" of module "blog"). It defaults to the entity name.
export type SeoReference = {
  entity: string;
  entity_id: string;
  module?: string;
};
