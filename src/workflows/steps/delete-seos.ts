import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { SEO_MODULE } from "../../modules/seo";
import type SeoModuleService from "../../modules/seo/service";

export const deleteSeosStepId = "delete-seos";

// Soft delete, so the compensation can restore them.
export const deleteSeosStep = createStep(
  deleteSeosStepId,
  async (ids: string[], { container }) => {
    if (!ids.length) {
      return new StepResponse(undefined, []);
    }

    const service = container.resolve<SeoModuleService>(SEO_MODULE);
    await service.softDeleteSeos(ids);

    return new StepResponse(undefined, ids);
  },
  async (ids, { container }) => {
    if (!ids?.length) {
      return;
    }

    const service = container.resolve<SeoModuleService>(SEO_MODULE);
    await service.restoreSeos(ids);
  },
);
