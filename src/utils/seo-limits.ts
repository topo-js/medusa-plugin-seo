// Character limits shared by the API validators, the admin form and the storefront helper.
// `recommended`: what Google shows before cutting the snippet (a guide, not enforced).
// `max`: what the API accepts.
export const SEO_LIMITS = {
  title: { recommended: 60, max: 120 },
  description: { recommended: 160, max: 320 },
  og_title: { recommended: 60, max: 120 },
  og_description: { recommended: 200, max: 320 },
  url: { max: 2000 },
} as const;
