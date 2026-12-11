import {
  absoluteUrl,
  buildSeoMetadata,
  plainText,
  seoJsonLd,
  seoRobots,
} from "..";

const fallback = {
  title: "Shirt",
  description: "<p>A <b>cotton</b> shirt .</p>",
  image: "https://cdn.example.com/shirt.jpg",
  url: "/products/shirt",
};

describe("buildSeoMetadata", () => {
  it("falls back to the record's fields when there is no SEO", () => {
    expect(
      buildSeoMetadata(null, fallback, { origin: "https://shop.example.com" }),
    ).toEqual({
      title: "Shirt",
      description: "A cotton shirt.",
      alternates: { canonical: "https://shop.example.com/products/shirt" },
      openGraph: {
        title: "Shirt",
        description: "A cotton shirt.",
        url: "https://shop.example.com/products/shirt",
        type: "website",
        images: [{ url: "https://cdn.example.com/shirt.jpg" }],
      },
      twitter: {
        card: "summary_large_image",
        title: "Shirt",
        description: "A cotton shirt.",
        images: ["https://cdn.example.com/shirt.jpg"],
      },
    });
  });

  it("uses the SEO fields over the fallbacks", () => {
    const metadata = buildSeoMetadata(
      {
        title: "Cotton shirt | Shop",
        description: "Organic cotton shirt.",
        canonical_url: "https://shop.example.com/shirts/cotton",
        og_title: "The cotton shirt",
        og_description: "Soft and organic.",
        og_image: "/og/shirt.png",
      },
      fallback,
      { origin: "https://shop.example.com/", type: "article" },
    );

    expect(metadata.title).toBe("Cotton shirt | Shop");
    expect(metadata.description).toBe("Organic cotton shirt.");
    expect(metadata.alternates).toEqual({
      canonical: "https://shop.example.com/shirts/cotton",
    });
    expect(metadata.openGraph).toEqual({
      title: "The cotton shirt",
      description: "Soft and organic.",
      url: "https://shop.example.com/shirts/cotton",
      type: "article",
      images: [{ url: "https://shop.example.com/og/shirt.png" }],
    });
    expect(metadata.twitter.title).toBe("The cotton shirt");
  });

  it("treats blank SEO fields as empty", () => {
    expect(buildSeoMetadata({ title: "  " }, fallback).title).toBe("Shirt");
  });

  it("sets robots only for noindex or nofollow", () => {
    expect(buildSeoMetadata({}, fallback).robots).toBeUndefined();
    expect(buildSeoMetadata({ noindex: true }, fallback).robots).toEqual({
      index: false,
      follow: true,
    });
  });

  it("uses a summary card without an image", () => {
    const metadata = buildSeoMetadata(null, { title: "Shirt" });

    expect(metadata.twitter).toEqual({ card: "summary", title: "Shirt" });
    expect(metadata.description).toBeUndefined();
    expect(metadata.alternates).toBeUndefined();
  });
});

describe("plainText", () => {
  it("cuts at a word", () => {
    expect(plainText("one two three four", 12)).toBe("one two…");
  });

  it("returns undefined for empty text", () => {
    expect(plainText("<p> </p>")).toBeUndefined();
  });
});

describe("absoluteUrl", () => {
  it("keeps absolute URLs and paths without origin", () => {
    expect(absoluteUrl("https://a.com/x", "https://b.com")).toBe(
      "https://a.com/x",
    );
    expect(absoluteUrl("/x")).toBe("/x");
  });
});

describe("seoRobots", () => {
  it("joins the directives", () => {
    expect(seoRobots({ noindex: true, nofollow: true })).toBe(
      "noindex, nofollow",
    );
    expect(seoRobots({ noindex: false })).toBeUndefined();
  });
});

describe("seoJsonLd", () => {
  it("adds @context and escapes <", () => {
    expect(
      seoJsonLd({
        structured_data: { "@type": "FAQPage", name: "</script>" },
      }),
    ).toBe(
      '{"@context":"https://schema.org","@type":"FAQPage","name":"\\u003c/script>"}',
    );
  });

  it("keeps an existing @context", () => {
    expect(
      seoJsonLd({ structured_data: { "@context": "https://x", a: 1 } }),
    ).toBe('{"@context":"https://x","a":1}');
  });

  it("returns undefined without data", () => {
    expect(seoJsonLd({ structured_data: {} })).toBeUndefined();
    expect(seoJsonLd(null)).toBeUndefined();
  });
});
