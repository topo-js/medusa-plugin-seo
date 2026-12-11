# @topo-js/medusa-plugin-seo

SEO for [Medusa](https://medusajs.com) 2.23+: title, meta description, canonical URL, robots, Open Graph and JSON-LD for products, categories, collections and any model you link, with admin widgets (character counters and a Google preview) and a storefront helper that turns it into page metadata.

- One `seo` model, linked to products, product categories and collections with module links. Link your own models (brands, blog posts...) without changing the plugin.
- Admin: an SEO card on the product, category and collection pages.
- Store: `?fields=+seo.*` on the product, category and collection routes.
- Storefront: `buildSeoMetadata()` returns a Next.js `Metadata` object with fallbacks to the record's own title, description and image; `seoJsonLd()` the JSON-LD.
- Text fields are translatable (Settings > Translations).

## Install

```bash
npm install @topo-js/medusa-plugin-seo
```

```ts
// medusa-config.ts
module.exports = defineConfig({
  // ...
  plugins: [{ resolve: "@topo-js/medusa-plugin-seo", options: {} }],
});
```

```bash
npx medusa db:migrate
```

## Data model

One `seo` record per linked record (table `topojs_seo`). Every field is optional: the storefront falls back to the record's own fields.

| Field             | Type    | Fallback in `buildSeoMetadata`                                 |
| ----------------- | ------- | -------------------------------------------------------------- |
| `title`           | text    | the record's title                                             |
| `description`     | text    | the record's description, as plain text, cut at 160 characters |
| `canonical_url`   | text    | the page's URL (absolute URL or a path)                        |
| `noindex`         | boolean | `false`                                                        |
| `nofollow`        | boolean | `false`                                                        |
| `og_title`        | text    | `title`                                                        |
| `og_description`  | text    | `description`                                                  |
| `og_image`        | text    | the record's image                                             |
| `structured_data` | json    | none: extra JSON-LD (a schema.org object)                      |
| `metadata`        | json    |                                                                |

`title`, `description`, `og_title` and `og_description` are translatable. Twitter cards use the Open Graph values. Recommended lengths (`SEO_LIMITS`): title 60, description 160 characters; the API accepts up to 120 and 320.

The links (`topojs_product_seo`, `topojs_product_category_seo`, `topojs_product_collection_seo`) delete the SEO with its record.

## API

### Admin

| Route                               | What                                                                  |
| ----------------------------------- | --------------------------------------------------------------------- |
| `GET /admin/products/:id/seo`       | `{ seo }`, `null` when the product has none                           |
| `POST /admin/products/:id/seo`      | creates or updates it: omitted fields are kept, `null` clears a field |
| `DELETE /admin/products/:id/seo`    | removes it, so the defaults apply again                               |
| `/admin/product-categories/:id/seo` | the same for categories                                               |
| `/admin/collections/:id/seo`        | the same for collections                                              |

```bash
curl -X POST http://localhost:9000/admin/products/prod_123/seo \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{ "title": "Cotton shirt | Shop", "description": "Organic cotton shirt.", "noindex": false }'
```

The body accepts `additional_data`, passed to the `seoUpserted` hook.

### Store

```
GET /store/products?fields=+seo.*
GET /store/products/:id?fields=+seo.*
GET /store/product-categories?fields=+seo.*
GET /store/collections/:id?fields=+seo.*
```

With `?locale=` or the `x-medusa-locale` header, the text fields come translated.

## Admin

An **SEO** card on the product, category and collection pages, with a Google preview of what is saved (or the defaults). **Edit** opens a drawer with character counters, a live Google preview, robots switches, the share image (URL or upload) and a JSON-LD field. **Translations** opens Settings > Translations for the record, **Reset** removes it.

## Storefront

```ts
// app/[countryCode]/(main)/products/[handle]/page.tsx (Next.js)
import { buildSeoMetadata, seoJsonLd } from "@topo-js/medusa-plugin-seo/storefront";

export async function generateMetadata({ params }) {
  const product = await getProduct(params.handle, { fields: "+seo.*" });

  return buildSeoMetadata(
    product.seo,
    {
      title: product.title,
      description: product.description,
      image: product.thumbnail,
      url: `/products/${product.handle}`,
    },
    { origin: "https://shop.example.com" },
  );
}

export default async function ProductPage({ params }) {
  const product = await getProduct(params.handle, { fields: "+seo.*" });
  const jsonLd = seoJsonLd(product.seo);

  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      )}
      {/* ... */}
    </>
  );
}
```

| Export             | What                                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| `buildSeoMetadata` | `{ title, description, alternates.canonical, robots, openGraph, twitter }` with the fallbacks above |
| `seoJsonLd`        | the JSON-LD text for a `<script type="application/ld+json">`, with `@context` and `<` escaped       |
| `seoRobots`        | `"noindex, nofollow"` for frameworks without a metadata object                                      |
| `plainText`        | HTML to one line of text, cut at a word                                                             |
| `SEO_LIMITS`       | recommended and maximum lengths                                                                     |

The helper imports no backend code. Combine `seoJsonLd` with the page's own `Product` or `BreadcrumbList` JSON-LD; the field is for extras such as an FAQ.

## Link your own models

Any model can have SEO. Define the link in your project:

```ts
// src/links/brand-seo.ts
import { defineLink } from "@medusajs/framework/utils";
import BrandModule from "@topo-js/medusa-plugin-brand/modules/brand";
import SeoModule from "@topo-js/medusa-plugin-seo/modules/seo";

export default defineLink(BrandModule.linkable.brand, {
  linkable: SeoModule.linkable.seo,
  deleteCascade: true,
});
```

Run `npx medusa db:migrate`, then write it with the workflows. `entity` is the `query.graph` entity; `module` is needed only when the module name differs from the entity (entity `post` of module `blog`):

```ts
import { upsertSeoWorkflow } from "@topo-js/medusa-plugin-seo/workflows";

await upsertSeoWorkflow(container).run({
  input: { entity: "brand", entity_id: brand.id, seo: { title: "Acme tools" } },
});
```

and read it with `query.graph({ entity: "brand", fields: ["*", "seo.*"] })`.

## Workflows

| Workflow            | Input                                                   | Hook                                                       |
| ------------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| `upsertSeoWorkflow` | `{ entity, entity_id, module?, seo, additional_data? }` | `seoUpserted({ seo, entity, entity_id, additional_data })` |
| `deleteSeoWorkflow` | `{ entity, entity_id, module? }`                        | `seoDeleted({ ids, entity, entity_id })`                   |

Both emit `<entity>.updated` (`product.updated`, `product-category.updated`, `product-collection.updated`, `brand.updated`) so storefront caches and search indexes that listen to it re-read the record.

## Extend

Send extra fields in `additional_data` and handle them in the hook, for example to keep an external system in sync:

```ts
// src/api/middlewares.ts
import { defineMiddlewares } from "@medusajs/framework/http";
import { z } from "@medusajs/framework/zod";

export default defineMiddlewares({
  routes: [
    {
      method: ["POST"],
      matcher: "/admin/products/:id/seo",
      additionalDataValidator: { focus_keyword: z.string().optional() },
    },
  ],
});
```

```ts
// src/workflows/hooks/seo-upserted.ts
import { upsertSeoWorkflow } from "@topo-js/medusa-plugin-seo/workflows";

upsertSeoWorkflow.hooks.seoUpserted(
  async ({ seo, additional_data }, { container }) => {
    // save additional_data.focus_keyword, notify a service...
  },
);
```

## Development

```bash
npm install
npm run build                       # medusa plugin:build, into .medusa/server
npm run lint
npm run typecheck
npm run test:unit
npm run test:integration:http       # needs Postgres and a build (runs in CI)
npx medusa plugin:db:generate       # after changing a model
```

The HTTP integration tests boot a bare Medusa app (`integration-tests/app/medusa-config.ts`) that loads the plugin from its build, so run `npm run build` first. They create their own database with `DB_HOST`, `DB_PORT`, `DB_USERNAME` and `DB_PASSWORD`.

To try it in a Medusa app while developing, run `npx medusa plugin:publish` here and `npx medusa plugin:add @topo-js/medusa-plugin-seo` in the app, then `npm run dev` here to rebuild on change.

## Release

```bash
npm version minor        # or patch / major
git push --follow-tags   # the Release workflow publishes the tag to npm
```

The workflow publishes with npm [Trusted Publishing](https://docs.npmjs.com/trusted-publishers), no token. The first version is published by hand (`npm publish --access public`).

## License

MIT
