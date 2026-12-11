import { defineWidgetConfig } from "@medusajs/admin-sdk";
import type {
  AdminProductCategory,
  DetailWidgetProps,
} from "@medusajs/framework/types";
import { SeoSection } from "../components/seo-section";

const ProductCategorySeoWidget = ({
  data: category,
}: DetailWidgetProps<AdminProductCategory>) => (
  <SeoSection
    resources="product-categories"
    id={category.id}
    entity="category"
    fallback={{
      title: category.name,
      description: category.description,
      path: `/categories/${category.handle}`,
    }}
  />
);

export const config = defineWidgetConfig({
  zone: "product_category.details.after",
});

export default ProductCategorySeoWidget;
