import { getStrategicResourcePlanningAPIMock } from "@portfolio/api-contract";
import { setupServer } from "msw/node";

import { resource_entriesHandlers } from "./handlers/resource-entries";

export const server = setupServer(...resource_entriesHandlers, ...(getStrategicResourcePlanningAPIMock() as any));
