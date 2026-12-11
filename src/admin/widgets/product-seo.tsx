import { defineWidgetConfig } from "@medusajs/admin-sdk";
import type {
  AdminProduct,
  DetailWidgetProps,
} from "@medusajs/framework/types";
import { SeoSection } from "../components/seo-section";

const ProductSeoWidget = ({
  data: product,
}: DetailWidgetProps<AdminProduct>) => (
  <SeoSection
    resources="products"
    id={product.id}
    entity="product"
    fallback={{
      title: product.title,
      description: product.description,
      image: product.thumbnail,
      path: `/products/${product.handle}`,
    }}
  />
);

export const config = defineWidgetConfig({
  zone: "product.details.after",
});

export default ProductSeoWidget;
