import {
  moduleOf,
  seoLinkDefinition,
  updatedEventName,
} from "../seo-reference";

describe("seoLinkDefinition", () => {
  it("links a product category through the product module", () => {
    expect(
      seoLinkDefinition(
        { entity: "product_category", entity_id: "pcat_1" },
        "seo_1",
      ),
    ).toEqual({
      product: { product_category_id: "pcat_1" },
      seo: { seo_id: "seo_1" },
    });
  });

  it("uses the entity name as module for other entities", () => {
    expect(
      seoLinkDefinition({ entity: "brand", entity_id: "brand_1" }, "seo_1"),
    ).toEqual({ brand: { brand_id: "brand_1" }, seo: { seo_id: "seo_1" } });
  });

  it("uses the given module when it differs from the entity", () => {
    expect(
      seoLinkDefinition(
        { entity: "post", entity_id: "post_1", module: "blog" },
        "seo_1",
      ),
    ).toEqual({ blog: { post_id: "post_1" }, seo: { seo_id: "seo_1" } });
  });
});

describe("moduleOf", () => {
  it("ignores `module` for the entities this plugin links", () => {
    expect(
      moduleOf({ entity: "product", entity_id: "prod_1", module: "other" }),
    ).toBe("product");
  });
});

describe("updatedEventName", () => {
  it.each([
    ["product", "product.updated"],
    ["product_category", "product-category.updated"],
    ["product_collection", "product-collection.updated"],
    ["brand", "brand.updated"],
  ])("%s -> %s", (entity, event) => {
    expect(updatedEventName({ entity, entity_id: "x" })).toBe(event);
  });
});
