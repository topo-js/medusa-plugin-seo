import { defineLink } from "@medusajs/framework/utils";
import ProductModule from "@medusajs/medusa/product";
import SeoModule from "../modules/seo";

// One SEO record per product category; deleting the product category deletes it.
// query.graph: product_category -> "seo.*"
export default defineLink(
  ProductModule.linkable.productCategory,
  { linkable: SeoModule.linkable.seo, deleteCascade: true },
  // Prefixed like the seo table, so it never clashes with a project's own link.
  { database: { table: "topojs_product_category_seo" } },
);
