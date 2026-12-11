import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { deleteSeoWorkflow } from "../../workflows/delete-seo";
import { upsertSeoWorkflow } from "../../workflows/upsert-seo";
import type { PostAdminUpsertSeoSchemaType } from "./validators";

// GET, POST and DELETE of /admin/<resources>/:id/seo for one entity.
// Each route.ts exports them: const route = seoRoute("product"); export const GET = route.GET...
export const seoRoute = (entity: string) => {
  const readSeo = async (req: AuthenticatedMedusaRequest) => {
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
    const { data } = await query.graph(
      {
        entity,
        fields: ["id", "seo.*"],
        filters: { id: req.params.id },
      },
      { throwIfKeyNotFound: true },
    );

    return data[0]?.seo ?? null;
  };

  const GET = async (req: AuthenticatedMedusaRequest, res: MedusaResponse) => {
    res.json({ seo: await readSeo(req) });
  };

  // Creates the SEO or updates it: omitted fields keep their value, null clears them.
  const POST = async (
    req: AuthenticatedMedusaRequest<PostAdminUpsertSeoSchemaType>,
    res: MedusaResponse,
  ) => {
    const { additional_data, ...seo } = req.validatedBody;

    await upsertSeoWorkflow(req.scope).run({
      input: { entity, entity_id: req.params.id, seo, additional_data },
    });

    res.json({ seo: await readSeo(req) });
  };

  const DELETE = async (
    req: AuthenticatedMedusaRequest,
    res: MedusaResponse,
  ) => {
    const { result } = await deleteSeoWorkflow(req.scope).run({
      input: { entity, entity_id: req.params.id },
    });

    res.json({ id: result[0] ?? null, object: "seo", deleted: true });
  };

  return { GET, POST, DELETE };
};
