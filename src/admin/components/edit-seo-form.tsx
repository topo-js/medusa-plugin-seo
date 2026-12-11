import { zodResolver } from "@hookform/resolvers/zod";
import { Form, KeyboundForm } from "@medusajs/dashboard/components";
import {
  Button,
  Drawer,
  Heading,
  Input,
  Switch,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui";
import { useForm } from "react-hook-form";
import { getI18n, useTranslation } from "react-i18next";
import * as zod from "zod";
import { SEO_LIMITS } from "../../utils/seo-limits";
import { useUpsertSeo } from "../lib/queries";
import type { Seo, SeoFallback, SeoInput, SeoResources } from "../lib/types";
import { plainText } from "../lib/utils";
import { CharacterCount } from "./character-count";
import { GooglePreview } from "./google-preview";
import { OgImageInput } from "./og-image-input";

// Messages resolve when validation runs, in the admin's current language.
const message =
  (key: string, values: Record<string, unknown> = {}) =>
  () =>
    getI18n().t(key, values);

const text = (max: number) =>
  zod
    .string()
    .max(max, { error: message("topojsSeo.errors.tooLong", { max }) });

const url = zod
  .string()
  .trim()
  .refine(
    (value) =>
      !value || /^https?:\/\/\S+$/.test(value) || /^\/\S*$/.test(value),
    {
      error: message("topojsSeo.errors.url"),
    },
  );

const json = zod.string().refine(
  (value) => {
    if (!value.trim()) {
      return true;
    }

    try {
      const parsed: unknown = JSON.parse(value);

      return !!parsed && typeof parsed === "object" && !Array.isArray(parsed);
    } catch {
      return false;
    }
  },
  { error: message("topojsSeo.errors.json") },
);

export const schema = zod.object({
  title: text(SEO_LIMITS.title.max),
  description: text(SEO_LIMITS.description.max),
  canonical_url: url,
  noindex: zod.boolean(),
  nofollow: zod.boolean(),
  og_title: text(SEO_LIMITS.og_title.max),
  og_description: text(SEO_LIMITS.og_description.max),
  og_image: url,
  structured_data: json,
});

export type SeoFormValues = zod.infer<typeof schema>;

export const toFormValues = (seo?: Seo | null): SeoFormValues => ({
  title: seo?.title ?? "",
  description: seo?.description ?? "",
  canonical_url: seo?.canonical_url ?? "",
  noindex: seo?.noindex ?? false,
  nofollow: seo?.nofollow ?? false,
  og_title: seo?.og_title ?? "",
  og_description: seo?.og_description ?? "",
  og_image: seo?.og_image ?? "",
  structured_data: seo?.structured_data
    ? JSON.stringify(seo.structured_data, null, 2)
    : "",
});

const orNull = (value: string) => value.trim() || null;

export const toSeoInput = (values: SeoFormValues): SeoInput => ({
  title: orNull(values.title),
  description: orNull(values.description),
  canonical_url: orNull(values.canonical_url),
  noindex: values.noindex,
  nofollow: values.nofollow,
  og_title: orNull(values.og_title),
  og_description: orNull(values.og_description),
  og_image: orNull(values.og_image),
  structured_data: values.structured_data.trim()
    ? (JSON.parse(values.structured_data) as Record<string, unknown>)
    : null,
});

type Props = {
  resources: SeoResources;
  id: string;
  seo: Seo | null;
  fallback: SeoFallback;
  // "the product", "the category"... for the hints.
  entityLabel: string;
  onSuccess: () => void;
};

// The edit form of the SEO widget, in a Drawer like the dashboard's edit forms.
export const EditSeoForm = ({
  resources,
  id,
  seo,
  fallback,
  entityLabel,
  onSuccess,
}: Props) => {
  const { t } = useTranslation();
  const { mutateAsync, isPending } = useUpsertSeo(resources, id);

  const form = useForm<SeoFormValues>({
    defaultValues: toFormValues(seo),
    resolver: zodResolver(schema),
  });

  const values = form.watch();

  const handleSubmit = form.handleSubmit(async (values) => {
    await mutateAsync(toSeoInput(values), {
      onSuccess: () => {
        toast.success(t("topojsSeo.toast.saved"));
        onSuccess();
      },
      onError: (err) =>
        toast.error(t("topojsSeo.toast.saveFailed", { message: err.message })),
    });
  });

  const counted = (
    name: "title" | "description" | "og_title" | "og_description",
    label: string,
    hint: string,
    recommended: number,
    multiline = false,
  ) => (
    <Form.Field
      control={form.control}
      name={name}
      render={({ field }) => (
        <Form.Item>
          <div className="flex items-center justify-between">
            <Form.Label optional>{label}</Form.Label>
            <CharacterCount value={field.value} recommended={recommended} />
          </div>
          <Form.Control>
            {multiline ? (
              <Textarea {...field} rows={3} />
            ) : (
              <Input {...field} />
            )}
          </Form.Control>
          <Form.Hint>{hint}</Form.Hint>
          <Form.ErrorMessage />
        </Form.Item>
      )}
    />
  );

  const toggle = (
    name: "noindex" | "nofollow",
    label: string,
    hint: string,
  ) => (
    <Form.Field
      control={form.control}
      name={name}
      render={({ field: { value, onChange, ...field } }) => (
        <Form.Item>
          <div className="flex items-start justify-between gap-x-4">
            <div className="flex flex-col">
              <Form.Label>{label}</Form.Label>
              <Form.Hint>{hint}</Form.Hint>
            </div>
            <Form.Control>
              <Switch {...field} checked={value} onCheckedChange={onChange} />
            </Form.Control>
          </div>
        </Form.Item>
      )}
    />
  );

  return (
    <Form {...form}>
      <KeyboundForm
        onSubmit={handleSubmit}
        className="flex flex-1 flex-col overflow-hidden"
      >
        <Drawer.Body className="flex max-w-full flex-1 flex-col gap-y-8 overflow-y-auto">
          <div className="flex flex-col gap-y-2">
            <Text size="small" weight="plus">
              {t("topojsSeo.preview.google")}
            </Text>
            <GooglePreview
              title={values.title.trim() || fallback.title}
              description={
                values.description.trim() || plainText(fallback.description)
              }
              url={values.canonical_url.trim() || fallback.path}
            />
          </div>

          <div className="flex flex-col gap-y-4">
            <Heading level="h3">{t("topojsSeo.sections.search")}</Heading>
            {counted(
              "title",
              t("topojsSeo.fields.title"),
              t("topojsSeo.fields.titleHint", { entity: entityLabel }),
              SEO_LIMITS.title.recommended,
            )}
            {counted(
              "description",
              t("topojsSeo.fields.description"),
              t("topojsSeo.fields.descriptionHint", { entity: entityLabel }),
              SEO_LIMITS.description.recommended,
              true,
            )}
            {toggle(
              "noindex",
              t("topojsSeo.fields.noindex"),
              t("topojsSeo.fields.noindexHint"),
            )}
            {toggle(
              "nofollow",
              t("topojsSeo.fields.nofollow"),
              t("topojsSeo.fields.nofollowHint"),
            )}
          </div>

          <div className="flex flex-col gap-y-4">
            <Heading level="h3">{t("topojsSeo.sections.social")}</Heading>
            {counted(
              "og_title",
              t("topojsSeo.fields.ogTitle"),
              t("topojsSeo.fields.ogTitleHint"),
              SEO_LIMITS.og_title.recommended,
            )}
            {counted(
              "og_description",
              t("topojsSeo.fields.ogDescription"),
              t("topojsSeo.fields.ogDescriptionHint"),
              SEO_LIMITS.og_description.recommended,
              true,
            )}
            <Form.Field
              control={form.control}
              name="og_image"
              render={({ field }) => (
                <Form.Item>
                  <Form.Label optional>
                    {t("topojsSeo.fields.ogImage")}
                  </Form.Label>
                  <OgImageInput
                    value={field.value}
                    fallback={fallback.image}
                    onChange={field.onChange}
                  />
                  <Form.Hint>
                    {t("topojsSeo.fields.ogImageHint", { entity: entityLabel })}
                  </Form.Hint>
                  <Form.ErrorMessage />
                </Form.Item>
              )}
            />
          </div>

          <div className="flex flex-col gap-y-4">
            <Heading level="h3">{t("topojsSeo.sections.advanced")}</Heading>
            <Form.Field
              control={form.control}
              name="canonical_url"
              render={({ field }) => (
                <Form.Item>
                  <Form.Label optional>
                    {t("topojsSeo.fields.canonicalUrl")}
                  </Form.Label>
                  <Form.Control>
                    <Input {...field} placeholder={fallback.path} />
                  </Form.Control>
                  <Form.Hint>
                    {t("topojsSeo.fields.canonicalUrlHint")}
                  </Form.Hint>
                  <Form.ErrorMessage />
                </Form.Item>
              )}
            />
            <Form.Field
              control={form.control}
              name="structured_data"
              render={({ field }) => (
                <Form.Item>
                  <Form.Label optional>
                    {t("topojsSeo.fields.structuredData")}
                  </Form.Label>
                  <Form.Control>
                    <Textarea
                      {...field}
                      rows={8}
                      className="font-mono text-xs"
                      spellCheck={false}
                    />
                  </Form.Control>
                  <Form.Hint>
                    {t("topojsSeo.fields.structuredDataHint")}
                  </Form.Hint>
                  <Form.ErrorMessage />
                </Form.Item>
              )}
            />
          </div>
        </Drawer.Body>
        <Drawer.Footer>
          <div className="flex items-center justify-end gap-x-2">
            <Drawer.Close asChild>
              <Button size="small" variant="secondary">
                {t("topojsSeo.actions.cancel")}
              </Button>
            </Drawer.Close>
            <Button size="small" type="submit" isLoading={isPending}>
              {t("topojsSeo.actions.save")}
            </Button>
          </div>
        </Drawer.Footer>
      </KeyboundForm>
    </Form>
  );
};
