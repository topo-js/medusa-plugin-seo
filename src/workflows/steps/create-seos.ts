import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { SEO_MODULE } from "../../modules/seo";
import type SeoModuleService from "../../modules/seo/service";
import type { SeoInput } from "../types";

export const createSeosStepId = "create-seos";

export const createSeosStep = createStep(
  createSeosStepId,
  async (input: SeoInput[], { container }) => {
    const service = container.resolve<SeoModuleService>(SEO_MODULE);
    const seos = await service.createSeos(input);

    return new StepResponse(
      seos,
      seos.map((seo) => seo.id),
    );
  },
  async (ids, { container }) => {
    if (!ids?.length) {
      return;
    }

    const service = container.resolve<SeoModuleService>(SEO_MODULE);
    await service.deleteSeos(ids);
  },
);
