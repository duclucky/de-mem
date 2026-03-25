import { config } from "./config.js";
import { MemoryService } from "./services/memory-service.js";
import { QueryService } from "./services/query-service.js";
import { ReceiptService } from "./services/receipt-service.js";
import { VerificationService } from "./services/verification-service.js";
import { AptosAnchorStore } from "./stores/aptos-anchor-store.js";
import { CatalogStore } from "./stores/catalog-store.js";
import { LocalAnchorStore } from "./stores/local-anchor-store.js";
import { LocalObjectStore } from "./stores/local-object-store.js";
import { ShelbyObjectStore } from "./stores/shelby-object-store.js";
export function createServices() {
    const objectStore = config.objectStoreDriver === "shelby"
        ? new ShelbyObjectStore({
            network: config.shelby.network,
            apiKey: config.shelby.apiKey,
            privateKey: config.shelby.privateKey,
            accountAddress: config.shelby.accountAddress,
            rpcBaseUrl: config.shelby.rpcBaseUrl,
            expirationDays: config.shelby.expirationDays,
        })
        : new LocalObjectStore(config.dataDir);
    const anchorStore = config.anchorDriver === "aptos"
        ? new AptosAnchorStore({
            network: config.aptos.network,
            nodeUrl: config.aptos.nodeUrl,
            privateKey: config.aptos.privateKey,
            moduleFunction: config.aptos.moduleFunction,
        })
        : new LocalAnchorStore(config.dataDir);
    const catalogStore = new CatalogStore(config.dataDir);
    const receiptService = new ReceiptService();
    const memoryService = new MemoryService(objectStore, catalogStore, receiptService, anchorStore);
    const queryService = new QueryService(catalogStore, objectStore);
    const verificationService = new VerificationService(catalogStore, receiptService);
    return {
        memoryService,
        queryService,
        verificationService,
    };
}
//# sourceMappingURL=app.js.map