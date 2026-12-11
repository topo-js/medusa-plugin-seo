import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { MedusaError } from "@medusajs/framework/utils";
import { SEO_MODULE } from "../../modules/seo";
import type SeoModuleService from "../../modules/seo/service";
import type { SeoInput } from "../types";

export type UpdateSeoInput = SeoInput & { id: string };

export const updateSeosStepId = "update-seos";

export const updateSeosStep = createStep(
  updateSeosStepId,
  async (input: UpdateSeoInput[], { container }) => {
    const service = container.resolve<SeoModuleService>(SEO_MODULE);
    const ids = input.map((seo) => seo.id);
    const previous = await service.listSeos({ id: ids });
    const missing = ids.filter((id) => !previous.some((s) => s.id === id));

    if (missing.length) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Seo with id: ${missing.join(", ")} was not found`,
      );
    }

    const seos = await service.updateSeos(input);

    return new StepResponse(seos, previous);
  },
  async (previous, { container }) => {
    if (!previous?.length) {
      return;
    }

    const service = container.resolve<SeoModuleService>(SEO_MODULE);
    await service.updateSeos(
      previous.map(
        ({
          id,
          title,
          description,
          canonical_url,
          noindex,
          nofollow,
          og_title,
          og_description,
          og_image,
          structured_data,
          metadata,
        }) => ({
          id,
          title,
          description,
          canonical_url,
          noindex,
          nofollow,
          og_title,
          og_description,
          og_image,
          structured_data,
          metadata,
        }),
      ),
    );
  },
);
