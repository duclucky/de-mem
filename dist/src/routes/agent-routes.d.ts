import type { IncomingMessage, ServerResponse } from "node:http";
import type { AppServices } from "../app.js";
export declare function handleApiRequest(req: IncomingMessage, res: ServerResponse, services: AppServices): Promise<void>;
