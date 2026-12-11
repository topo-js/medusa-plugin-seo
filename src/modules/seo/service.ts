import { MedusaService } from "@medusajs/framework/utils";
import Seo from "./models/seo";

// Generated CRUD: listSeos, createSeos, updateSeos, deleteSeos, softDeleteSeos...
// Each emits seo.created/updated/deleted.
class SeoModuleService extends MedusaService({ Seo }) {}

export default SeoModuleService;
