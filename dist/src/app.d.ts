import { MemoryService } from "./services/memory-service.js";
import { QueryService } from "./services/query-service.js";
import { VerificationService } from "./services/verification-service.js";
export declare function createServices(): {
    memoryService: MemoryService;
    queryService: QueryService;
    verificationService: VerificationService;
};
export type AppServices = ReturnType<typeof createServices>;
