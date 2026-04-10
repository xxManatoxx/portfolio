import { getStrategicResourcePlanningAPIMock } from "@portfolio/api-contract";
import { setupWorker } from "msw/browser";

import { resource_entriesHandlers } from "./handlers/resource-entries";

export const worker = setupWorker(...resource_entriesHandlers, ...(getStrategicResourcePlanningAPIMock() as any));
