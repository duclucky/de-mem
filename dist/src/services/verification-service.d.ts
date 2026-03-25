import { CatalogStore } from "../stores/catalog-store.js";
import { ReceiptService } from "./receipt-service.js";
export declare class VerificationService {
    private readonly catalogStore;
    private readonly receiptService;
    constructor(catalogStore: CatalogStore, receiptService: ReceiptService);
    verifyAgent(agentId: string): Promise<{
        valid: boolean;
        errors: string[];
        lastReceiptHash: string | null;
        agentId: string;
        receiptCount: number;
    }>;
}
