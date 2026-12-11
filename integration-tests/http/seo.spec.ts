import path from "path";
import { medusaIntegrationTestRunner } from "@medusajs/test-utils";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
// Import the workflow file directly: the workflows index would load the plugin's
// links a second time, which breaks the app's links.
import { upsertSeoWorkflow } from "@topo-js/medusa-plugin-seo/workflows/upsert-seo";
import { createAdminHeaders, createStoreHeaders } from "../helpers/auth";

jest.setTimeout(120 * 1000);

type Headers = { headers: Record<string, string> };

// What a project's hook would receive, see the plugin README.
const hookCalls: { entity: string; seoId: string; additional_data: unknown }[] =
  [];

upsertSeoWorkflow.hooks.seoUpserted(({ seo, entity, additional_data }) => {
  hookCalls.push({ entity, seoId: seo.id, additional_data });
});

medusaIntegrationTestRunner({
  cwd: path.join(__dirname, "../app"),
  env: {},
  testSuite: ({ api, getContainer }) => {
    describe("SEO", () => {
      let admin: Headers;
      let store: Headers;

      beforeEach(async () => {
        admin = await createAdminHeaders(getContainer());
        store = await createStoreHeaders(getContainer());
      });

      // A published product in the publishable key's sales channel, so the
      // store routes return it.
      const createStoreProduct = async (title: string) => {
        const container = getContainer();
        const [product] = await container
          .resolve(Modules.PRODUCT)
          .createProducts([{ title, status: "published" as const }]);
        const channel = await container
          .resolve(Modules.SALES_CHANNEL)
          .createSalesChannels({ name: "Web" });
        const [key] = await container
          .resolve(Modules.API_KEY)
          .listApiKeys({ token: store.headers["x-publishable-api-key"] });

        await container.resolve(ContainerRegistrationKeys.LINK).create([
          {
            [Modules.API_KEY]: { publishable_key_id: key.id },
            [Modules.SALES_CHANNEL]: { sales_channel_id: channel.id },
          },
          {
            [Modules.PRODUCT]: { product_id: product.id },
            [Modules.SALES_CHANNEL]: { sales_channel_id: channel.id },
          },
        ]);

        return product;
      };

      it("creates, reads, updates and resets a product's SEO", async () => {
        const product = await createStoreProduct("Shirt");
        const url = `/admin/products/${product.id}/seo`;

        expect((await api.get(url, admin)).data).toEqual({ seo: null });

        const created = await api.post(
          url,
          {
            title: "Cotton shirt",
            description: "Organic cotton shirt.",
            noindex: true,
            og_image: "https://cdn.example.com/shirt.png",
            structured_data: { "@type": "FAQPage" },
          },
          admin,
        );

        expect(created.data.seo).toMatchObject({
          id: expect.stringMatching(/^seo_/),
          title: "Cotton shirt",
          description: "Organic cotton shirt.",
          noindex: true,
          nofollow: false,
          og_image: "https://cdn.example.com/shirt.png",
          structured_data: { "@type": "FAQPage" },
        });

        // A second POST updates the same record: omitted fields are kept, null clears.
        const updated = await api.post(
          url,
          { title: "Shirt | Shop", og_image: null },
          admin,
        );

        expect(updated.data.seo).toMatchObject({
          id: created.data.seo.id,
          title: "Shirt | Shop",
          description: "Organic cotton shirt.",
          og_image: null,
        });

        const fromStore = await api.get(
          `/store/products/${product.id}?fields=+seo.*`,
          store,
        );

        expect(fromStore.data.product.seo).toMatchObject({
          title: "Shirt | Shop",
          noindex: true,
        });

        const deleted = await api.delete(url, admin);

        expect(deleted.data).toEqual({
          id: created.data.seo.id,
          object: "seo",
          deleted: true,
        });
        expect((await api.get(url, admin)).data).toEqual({ seo: null });
      });

      it("serves category and collection SEO in the admin and the store", async () => {
        const productModule = getContainer().resolve(Modules.PRODUCT);
        const [category] = await productModule.createProductCategories([
          { name: "Shirts", is_active: true, is_internal: false },
        ]);
        const [collection] = await productModule.createProductCollections([
          { title: "Summer" },
        ]);

        await api.post(
          `/admin/product-categories/${category.id}/seo`,
          { title: "Shirts for everyone" },
          admin,
        );
        await api.post(
          `/admin/collections/${collection.id}/seo`,
          { title: "Summer collection", canonical_url: "/collections/summer" },
          admin,
        );

        const categories = await api.get(
          `/store/product-categories?fields=+seo.*`,
          store,
        );

        expect(categories.data.product_categories[0].seo).toMatchObject({
          title: "Shirts for everyone",
        });

        const collections = await api.get(
          `/store/collections/${collection.id}?fields=+seo.*`,
          store,
        );

        expect(collections.data.collection.seo).toMatchObject({
          title: "Summer collection",
          canonical_url: "/collections/summer",
        });
      });

      it("rejects invalid input and unknown records", async () => {
        const product = await createStoreProduct("Shirt");
        const url = `/admin/products/${product.id}/seo`;

        await expect(
          api.post(url, { canonical_url: "not a url" }, admin),
        ).rejects.toMatchObject({ response: { status: 400 } });

        await expect(
          api.post(url, { title: "x".repeat(121) }, admin),
        ).rejects.toMatchObject({ response: { status: 400 } });

        await expect(
          api.post(url, { unknown_field: true }, admin),
        ).rejects.toMatchObject({ response: { status: 400 } });

        await expect(
          api.post("/admin/products/prod_missing/seo", { title: "A" }, admin),
        ).rejects.toMatchObject({ response: { status: 404 } });
      });

      it("passes additional_data to the seoUpserted hook", async () => {
        hookCalls.length = 0;
        const product = await createStoreProduct("Shirt");

        const {
          data: { seo },
        } = await api.post(
          `/admin/products/${product.id}/seo`,
          { title: "Shirt", additional_data: { source: "erp" } },
          admin,
        );

        expect(hookCalls).toEqual([
          {
            entity: "product",
            seoId: seo.id,
            additional_data: { source: "erp" },
          },
        ]);
      });

      it("deletes the SEO with its product", async () => {
        const product = await createStoreProduct("Shirt");
        const {
          data: { seo },
        } = await api.post(
          `/admin/products/${product.id}/seo`,
          { title: "Shirt" },
          admin,
        );

        await api.delete(`/admin/products/${product.id}`, admin);

        const remaining = await getContainer()
          .resolve("seo")
          .listSeos({ id: seo.id });

        expect(remaining).toEqual([]);
      });
    });
  },
});
