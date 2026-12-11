import { Text } from "@medusajs/ui";
import { SEO_LIMITS } from "../../utils/seo-limits";
import { truncate } from "../lib/utils";

type Props = {
  title: string;
  description: string;
  // Canonical URL or storefront path, shown as Google's breadcrumb.
  url: string;
};

// "https://shop.com/products/shirt" or "/products/shirt" -> "shop.com › products › shirt".
const breadcrumb = (url: string) => {
  const match = url.match(/^https?:\/\/([^/]+)(.*)$/);
  const host = match?.[1];
  const path = (match ? match[2] : url).split(/[?#]/)[0];
  const parts = path.split("/").filter(Boolean);

  return [host, ...parts].filter(Boolean).join(" › ");
};

// How the page may look in Google's results: titles and snippets are cut
// around the recommended lengths.
export const GooglePreview = ({ title, description, url }: Props) => (
  <div className="bg-ui-bg-component flex flex-col gap-y-1 rounded-lg px-4 py-3 shadow-borders-base">
    <Text size="small" className="text-ui-fg-subtle truncate">
      {breadcrumb(url)}
    </Text>
    <Text
      size="large"
      leading="compact"
      className="truncate text-[#1a0dab] dark:text-[#8ab4f8]"
    >
      {truncate(title, SEO_LIMITS.title.recommended)}
    </Text>
    {description && (
      <Text size="small" className="text-ui-fg-subtle line-clamp-2">
        {truncate(description, SEO_LIMITS.description.recommended)}
      </Text>
    )}
  </div>
);
