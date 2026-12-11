import { seoRoute } from "../../../../utils/seo-route";

// GET reads the product category's SEO, POST creates or updates it, DELETE removes it.
const route = seoRoute("product_category");

export const GET = route.GET;
export const POST = route.POST;
export const DELETE = route.DELETE;
