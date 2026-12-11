import { defineMiddlewares } from "@medusajs/framework/http";
import { adminCollectionsSeoRoutesMiddlewares } from "./admin/collections/middlewares";
import { adminProductCategoriesSeoRoutesMiddlewares } from "./admin/product-categories/middlewares";
import { adminProductsSeoRoutesMiddlewares } from "./admin/products/middlewares";
import { storeCollectionsSeoRoutesMiddlewares } from "./store/collections/middlewares";
import { storeProductCategoriesSeoRoutesMiddlewares } from "./store/product-categories/middlewares";
import { storeProductsSeoRoutesMiddlewares } from "./store/products/middlewares";

export default defineMiddlewares({
  routes: [
    ...adminProductsSeoRoutesMiddlewares,
    ...adminProductCategoriesSeoRoutesMiddlewares,
    ...adminCollectionsSeoRoutesMiddlewares,
    ...storeProductsSeoRoutesMiddlewares,
    ...storeProductCategoriesSeoRoutesMiddlewares,
    ...storeCollectionsSeoRoutesMiddlewares,
  ],
});
