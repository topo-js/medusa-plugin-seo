import {
  createHook,
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import type { AdditionalData } from "@medusajs/framework/types";
import {
  createRemoteLinkStep,
  emitEventStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows";
import { createSeosStep } from "./steps/create-seos";
import { updateSeosStep } from "./steps/update-seos";
import type { SeoInput, SeoReference } from "./types";
import { seoLinkDefinition, updatedEventName } from "./utils/seo-reference";

export type UpsertSeoWorkflowInput = SeoReference & {
  seo: SeoInput;
} & AdditionalData;

export const upsertSeoWorkflowId = "upsert-seo";

// Creates the record's SEO and links it, or updates the one it has.
// The entity must be linked to seo: this plugin links product,
// product_category and product_collection; projects link their own (see README).
export const upsertSeoWorkflow = createWorkflow(
  upsertSeoWorkflowId,
  (input: UpsertSeoWorkflowInput) => {
    const { data: records } = useQueryGraphStep({
      entity: input.entity,
      fields: ["id", "seo.id"],
      filters: { id: input.entity_id },
      options: { throwIfKeyNotFound: true },
    }).config({ name: "get-seo-record" });

    const existingId = transform(
      { records },
      ({ records }): string | null => records[0]?.seo?.id ?? null,
    );

    const updated = when(
      "update-existing-seo",
      { existingId },
      ({ existingId }) => !!existingId,
    ).then(() => {
      const update = transform(
        { existingId, input },
        ({ existingId, input }) => [{ ...input.seo, id: existingId as string }],
      );

      return updateSeosStep(update);
    });

    const created = when(
      "create-and-link-seo",
      { existingId },
      ({ existingId }) => !existingId,
    ).then(() => {
      const seos = createSeosStep(
        transform({ input }, ({ input }) => [input.seo]),
      );

      const links = transform({ input, seos }, ({ input, seos }) => [
        seoLinkDefinition(input, seos[0].id),
      ]);

      createRemoteLinkStep(links);

      return seos;
    });

    const seo = transform(
      { updated, created },
      ({ updated, created }) => (updated ?? created)![0],
    );

    // Storefront caches and search indexes re-read the record.
    emitEventStep({
      eventName: transform({ input }, ({ input }) => updatedEventName(input)),
      data: { id: input.entity_id },
    });

    const seoUpserted = createHook("seoUpserted", {
      seo,
      entity: input.entity,
      entity_id: input.entity_id,
      additional_data: input.additional_data,
    });

    return new WorkflowResponse(seo, { hooks: [seoUpserted] });
  },
);
