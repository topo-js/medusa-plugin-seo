import { defineLink } from "@medusajs/framework/utils";
import ProductModule from "@medusajs/medusa/product";
import SeoModule from "../modules/seo";

// One SEO record per product collection; deleting the product collection deletes it.
// query.graph: product_collection -> "seo.*"
export default defineLink(
  ProductModule.linkable.productCollection,
  { linkable: SeoModule.linkable.seo, deleteCascade: true },
  // Prefixed like the seo table, so it never clashes with a project's own link.
  { database: { table: "topojs_product_collection_seo" } },
);
