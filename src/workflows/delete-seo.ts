import {
  createHook,
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  dismissRemoteLinkStep,
  emitEventStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows";
import { deleteSeosStep } from "./steps/delete-seos";
import type { SeoReference } from "./types";
import { seoLinkDefinition, updatedEventName } from "./utils/seo-reference";

export type DeleteSeoWorkflowInput = SeoReference;

export const deleteSeoWorkflowId = "delete-seo";

// Removes the record's SEO, so the storefront falls back to the record's own
// fields. Does nothing when the record has none.
export const deleteSeoWorkflow = createWorkflow(
  deleteSeoWorkflowId,
  (input: DeleteSeoWorkflowInput) => {
    const { data: records } = useQueryGraphStep({
      entity: input.entity,
      fields: ["id", "seo.id"],
      filters: { id: input.entity_id },
      options: { throwIfKeyNotFound: true },
    }).config({ name: "get-seo-record" });

    const ids = transform({ records }, ({ records }): string[] =>
      records[0]?.seo?.id ? [records[0].seo.id as string] : [],
    );

    const links = transform({ input, ids }, ({ input, ids }) =>
      ids.map((id) => seoLinkDefinition(input, id)),
    );

    dismissRemoteLinkStep(links);
    deleteSeosStep(ids);

    emitEventStep({
      eventName: transform({ input }, ({ input }) => updatedEventName(input)),
      data: { id: input.entity_id },
    });

    const seoDeleted = createHook("seoDeleted", {
      ids,
      entity: input.entity,
      entity_id: input.entity_id,
    });

    return new WorkflowResponse(ids, { hooks: [seoDeleted] });
  },
);
