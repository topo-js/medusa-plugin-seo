import { ActionMenu, SectionRow } from "@medusajs/dashboard/components";
import { ArrowPath, Language, PencilSquare } from "@medusajs/icons";
import {
  Container,
  Drawer,
  Heading,
  Skeleton,
  Text,
  toast,
  usePrompt,
} from "@medusajs/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useDeleteSeo, useSeo } from "../lib/queries";
import type { SeoFallback, SeoResources } from "../lib/types";
import { plainText, seoTranslationsPath } from "../lib/utils";
import { EditSeoForm } from "./edit-seo-form";
import { GooglePreview } from "./google-preview";

type Props = {
  resources: SeoResources;
  id: string;
  fallback: SeoFallback;
  entity: "product" | "category" | "collection";
};

// The SEO card of a product, category or collection page: a Google preview of
// what is saved (or the defaults), robots, and an Edit drawer.
export const SeoSection = ({ resources, id, fallback, entity }: Props) => {
  const { t } = useTranslation();
  const prompt = usePrompt();
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError, error } = useSeo(resources, id);
  const remove = useDeleteSeo(resources, id);

  if (isError) {
    throw error;
  }

  const seo = data?.seo ?? null;
  const entityLabel = t(`topojsSeo.entities.${entity}`);

  const robots = [seo?.noindex && "noindex", seo?.nofollow && "nofollow"]
    .filter(Boolean)
    .join(", ");

  const reset = async () => {
    const confirmed = await prompt({
      title: t("topojsSeo.reset.title"),
      description: t("topojsSeo.reset.description"),
      confirmText: t("topojsSeo.reset.confirm"),
      cancelText: t("topojsSeo.actions.cancel"),
    });

    if (!confirmed) {
      return;
    }

    remove.mutate(undefined, {
      onSuccess: () => toast.success(t("topojsSeo.toast.reset")),
      onError: (err) =>
        toast.error(t("topojsSeo.toast.saveFailed", { message: err.message })),
    });
  };

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">{t("topojsSeo.title")}</Heading>
        <ActionMenu
          groups={[
            {
              actions: [
                {
                  icon: <PencilSquare />,
                  label: t("topojsSeo.actions.edit"),
                  onClick: () => setOpen(true),
                },
                ...(seo
                  ? [
                      {
                        icon: <Language />,
                        label: t("topojsSeo.actions.translations"),
                        to: seoTranslationsPath(seo.id),
                      },
                    ]
                  : []),
              ],
            },
            ...(seo
              ? [
                  {
                    actions: [
                      {
                        icon: <ArrowPath />,
                        label: t("topojsSeo.actions.reset"),
                        onClick: reset,
                      },
                    ],
                  },
                ]
              : []),
          ]}
        />
      </div>
      <div className="px-6 py-4">
        {isLoading ? (
          <Skeleton className="h-[88px] w-full" />
        ) : (
          <GooglePreview
            title={seo?.title || fallback.title}
            description={seo?.description || plainText(fallback.description)}
            url={seo?.canonical_url || fallback.path}
          />
        )}
        {!isLoading && !seo && (
          <Text size="small" className="text-ui-fg-subtle mt-3">
            {t("topojsSeo.empty")}
          </Text>
        )}
      </div>
      {seo && (
        <>
          <SectionRow
            title={t("topojsSeo.fields.robots")}
            value={robots || t("topojsSeo.values.indexed")}
          />
          <SectionRow
            title={t("topojsSeo.fields.ogTitle")}
            value={seo.og_title || t("topojsSeo.values.default")}
          />
          <SectionRow
            title={t("topojsSeo.fields.ogImage")}
            value={
              seo.og_image ? (
                <img
                  src={seo.og_image}
                  alt=""
                  className="h-10 w-[76px] rounded object-cover"
                />
              ) : (
                t("topojsSeo.values.default")
              )
            }
          />
          <SectionRow
            title={t("topojsSeo.fields.structuredData")}
            value={
              seo.structured_data
                ? String(seo.structured_data["@type"] ?? "JSON-LD")
                : "-"
            }
          />
        </>
      )}
      <Drawer open={open} onOpenChange={setOpen}>
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title asChild>
              <Heading>{t("topojsSeo.edit")}</Heading>
            </Drawer.Title>
          </Drawer.Header>
          {open && !isLoading && (
            <EditSeoForm
              resources={resources}
              id={id}
              seo={seo}
              fallback={fallback}
              entityLabel={entityLabel}
              onSuccess={() => setOpen(false)}
            />
          )}
        </Drawer.Content>
      </Drawer>
    </Container>
  );
};
