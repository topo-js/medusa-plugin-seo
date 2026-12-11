import { model } from "@medusajs/framework/utils";

// The SEO of one product, category, collection or any record linked to it
// (see src/links). Every field is optional: the storefront falls back to the
// record's own title, description and image.
// Text fields are translatable: Settings > Translations in the admin, and the
// store routes return them in the request locale.
// Table prefixed with "topojs_" so it never clashes with a project's own "seo" table;
// the entity stays "seo" (product.seo, Translations, query.graph).
const Seo = model.define(
  { name: "seo", tableName: "topojs_seo" },
  {
    id: model.id({ prefix: "seo" }).primaryKey(),
    title: model.text().translatable().nullable(),
    description: model.text().translatable().nullable(),
    // Absolute URL, or a path the storefront resolves against its origin.
    canonical_url: model.text().nullable(),
    noindex: model.boolean().default(false),
    nofollow: model.boolean().default(false),
    og_title: model.text().translatable().nullable(),
    og_description: model.text().translatable().nullable(),
    og_image: model.text().nullable(),
    // Extra JSON-LD for the page (a schema.org object, or { "@graph": [...] }).
    structured_data: model.json().nullable(),
    metadata: model.json().nullable(),
  },
);

export default Seo;
