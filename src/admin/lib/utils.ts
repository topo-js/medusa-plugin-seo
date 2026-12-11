// Settings > Translations, filtered to one SEO record (same link as product types and tags).
export const seoTranslationsPath = (id: string) =>
  `/settings/translations/edit?reference=seo&reference_id=${id}`;

// One line of plain text from a description that may hold HTML.
export const plainText = (text?: string | null) =>
  (text ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Cut at a word with "…", as Google does with long titles and snippets.
export const truncate = (text: string, max: number) => {
  if (text.length <= max) {
    return text;
  }

  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");

  return `${space > 0 ? cut.slice(0, space) : cut}…`;
};
