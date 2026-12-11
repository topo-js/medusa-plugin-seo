import { defineLink } from "@medusajs/framework/utils";
import ProductModule from "@medusajs/medusa/product";
import SeoModule from "../modules/seo";

// One SEO record per product; deleting the product deletes it.
// query.graph: product -> "seo.*"
export default defineLink(
  ProductModule.linkable.product,
  { linkable: SeoModule.linkable.seo, deleteCascade: true },
  // Prefixed like the seo table, so it never clashes with a project's own link.
  { database: { table: "topojs_product_seo" } },
);
