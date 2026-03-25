import type { AnchorStore } from "../stores/anchor-store.js";
import { CatalogStore } from "../stores/catalog-store.js";
import type { ObjectStore } from "../stores/object-store.js";
import type { MemoryIngestInput, MemoryRecord, MemorySummary } from "../types/domain.js";
import { ReceiptService } from "./receipt-service.js";
export declare class MemoryService {
    private readonly objectStore;
    private readonly catalogStore;
    private readonly receiptService;
    private readonly anchorStore;
    constructor(objectStore: ObjectStore, catalogStore: CatalogStore, receiptService: ReceiptService, anchorStore: AnchorStore);
    ingest(agentId: string, input: MemoryIngestInput): Promise<{
        summary: MemorySummary;
        raw: MemoryRecord;
    }>;
    getMemory(agentId: string, memoryId: string): Promise<{
        summary: MemorySummary;
        raw: MemoryRecord;
    } | null>;
    listMemories(agentId: string): Promise<MemorySummary[]>;
    getReceipt(agentId: string, memoryId: string): Promise<import("../types/domain.js").MemoryReceipt | undefined>;
    listReceipts(agentId: string): Promise<import("../types/domain.js").MemoryReceipt[]>;
}
