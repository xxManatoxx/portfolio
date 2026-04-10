import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { registerHealthCheckPaths } from "./paths/health-check";
import { registerUserPaths } from "./paths/user";
import { registerProjectPaths } from "./paths/project";
import { registerMemberPaths } from "./paths/member";
import { registerServiceAgreementPaths } from "./paths/service-agreement";
import { registerCategoryPaths } from "./paths/category";
import { registerAllocationTagPaths } from "./paths/allocation-tag";
import { registerPaymentMethodPaths } from "./paths/payment-method";
import { registerDigitalAssetTransactionPaths } from "./paths/digital-asset-transaction";
import { registerResourceEntryPaths } from "./paths/resource-entry";
import { registerResourceGroupPaths } from "./paths/resource-group";
import { registerShiftPaths } from "./paths/shift";
import { registerDashboardPaths } from "./paths/dashboard";
import { registerCalendarPaths } from "./paths/calendar";
import { registerActivityLogPaths } from "./paths/activity-log";

export const registry = new OpenAPIRegistry();

// --- パス登録 ---
registerHealthCheckPaths(registry);
registerUserPaths(registry);
registerProjectPaths(registry);
registerMemberPaths(registry);
registerServiceAgreementPaths(registry);
registerCategoryPaths(registry);
registerAllocationTagPaths(registry);
registerPaymentMethodPaths(registry);
registerDigitalAssetTransactionPaths(registry);
registerResourceEntryPaths(registry);
registerResourceGroupPaths(registry);
registerShiftPaths(registry);
registerDashboardPaths(registry);
registerCalendarPaths(registry);
registerActivityLogPaths(registry);

// --- ドキュメント設定 ---
export const openApiDocument = {
  openapi: "3.1.0" as const,
  info: {
    title: "Strategic Resource Planning API",
    version: "1.0.0",
    description: "Strategic Resource Planning (SRP) System for organizational resource optimization and allocation.",
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Development server",
    },
  ],
};
