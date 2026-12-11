import { defineWidgetConfig } from "@medusajs/admin-sdk";
import type {
  AdminCollection,
  DetailWidgetProps,
} from "@medusajs/framework/types";
import { SeoSection } from "../components/seo-section";

const ProductCollectionSeoWidget = ({
  data: collection,
}: DetailWidgetProps<AdminCollection>) => (
  <SeoSection
    resources="collections"
    id={collection.id}
    entity="collection"
    fallback={{
      title: collection.title,
      path: `/collections/${collection.handle}`,
    }}
  />
);

export const config = defineWidgetConfig({
  zone: "product_collection.details.after",
});

export default ProductCollectionSeoWidget;
