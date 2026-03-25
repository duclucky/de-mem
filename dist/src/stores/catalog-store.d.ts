import type { MemoryReceipt, MemorySummary } from "../types/domain.js";
export declare class CatalogStore {
    private readonly baseDir;
    constructor(baseDir: string);
    private catalogPath;
    private loadCatalog;
    private saveCatalog;
    append(agentId: string, summary: MemorySummary, receipt: MemoryReceipt): Promise<void>;
    getLastReceiptHash(agentId: string): Promise<string | null>;
    getSummary(agentId: string, memoryId: string): Promise<MemorySummary | undefined>;
    listSummaries(agentId: string): Promise<MemorySummary[]>;
    getReceipt(agentId: string, memoryId: string): Promise<MemoryReceipt | undefined>;
    listReceipts(agentId: string): Promise<MemoryReceipt[]>;
}
