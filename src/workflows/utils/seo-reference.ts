import { Modules } from "@medusajs/framework/utils";
import type { LinkDefinition } from "@medusajs/framework/types";
import { SEO_MODULE } from "../../modules/seo";
import type { SeoReference } from "../types";

// Entities linked to seo by this plugin (src/links), with the module that owns them.
export const SEO_LINKED_ENTITIES: Record<string, string> = {
  product: Modules.PRODUCT,
  product_category: Modules.PRODUCT,
  product_collection: Modules.PRODUCT,
};

// The module of an entity: this plugin's links first, then `module`, then the
// entity name (module "brand" owns entity "brand").
export const moduleOf = ({ entity, module }: SeoReference) =>
  SEO_LINKED_ENTITIES[entity] ?? module ?? entity;

// The link between a record and its SEO, as createRemoteLinkStep and
// dismissRemoteLinkStep take it. Linkable keys are "<entity>_id"
// (product_category_id), as Medusa names them.
export const seoLinkDefinition = (
  reference: SeoReference,
  seoId: string,
): LinkDefinition => ({
  [moduleOf(reference)]: { [`${reference.entity}_id`]: reference.entity_id },
  [SEO_MODULE]: { seo_id: seoId },
});

// The "<entity>.updated" event Medusa emits for the record, so storefront caches
// and search indexes that listen to it re-read the record with its SEO:
// product.updated, product-category.updated, product-collection.updated, brand.updated.
export const updatedEventName = ({ entity }: SeoReference) =>
  `${entity.replace(/_/g, "-")}.updated`;
