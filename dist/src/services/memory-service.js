import path from "node:path";
import { randomId, sha256Hex, stableStringify } from "../utils/crypto.js";
import { previewText } from "../utils/text.js";
export class MemoryService {
    objectStore;
    catalogStore;
    receiptService;
    anchorStore;
    constructor(objectStore, catalogStore, receiptService, anchorStore) {
        this.objectStore = objectStore;
        this.catalogStore = catalogStore;
        this.receiptService = receiptService;
        this.anchorStore = anchorStore;
    }
    async ingest(agentId, input) {
        const memoryId = input.memoryId ?? randomId("mem");
        const now = new Date().toISOString();
        const raw = {
            memoryId,
            agentId,
            sessionId: input.sessionId,
            role: input.role,
            kind: input.kind,
            text: input.text,
            tags: (input.tags ?? []).map((tag) => tag.trim()).filter(Boolean),
            payload: input.payload,
            metadata: input.metadata,
            embedding: input.embedding,
            source: input.source ?? "api",
            observedAt: input.observedAt ?? now,
            createdAt: now,
        };
        const contentHash = sha256Hex(stableStringify(raw));
        const objectKey = path.posix.join("agents", agentId, "memories", `${memoryId}.json`);
        const stored = await this.objectStore.putJson(objectKey, raw);
        const previousReceiptHash = await this.catalogStore.getLastReceiptHash(agentId);
        const receipt = this.receiptService.createReceipt({
            agentId,
            memoryId,
            objectKey,
            objectEtag: stored.etag,
            contentHash,
            previousReceiptHash,
        });
        const anchor = await this.anchorStore.anchorReceipt(receipt);
        const summary = {
            memoryId,
            agentId,
            sessionId: raw.sessionId,
            role: raw.role,
            kind: raw.kind,
            textPreview: previewText(raw.text),
            tags: raw.tags,
            source: raw.source,
            observedAt: raw.observedAt,
            createdAt: raw.createdAt,
            contentHash,
            objectKey,
            objectUrl: stored.url,
            objectProvider: stored.provider,
            objectEtag: stored.etag,
            receiptHash: receipt.receiptHash,
            previousReceiptHash: receipt.previousReceiptHash,
            anchor,
            embeddingDimensions: raw.embedding?.length,
        };
        await this.catalogStore.append(agentId, summary, receipt);
        return { summary, raw };
    }
    async getMemory(agentId, memoryId) {
        const summary = await this.catalogStore.getSummary(agentId, memoryId);
        if (!summary) {
            return null;
        }
        const raw = await this.objectStore.getJson(summary.objectKey);
        return { summary, raw };
    }
    async listMemories(agentId) {
        const summaries = await this.catalogStore.listSummaries(agentId);
        return summaries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    async getReceipt(agentId, memoryId) {
        return this.catalogStore.getReceipt(agentId, memoryId);
    }
    async listReceipts(agentId) {
        return this.catalogStore.listReceipts(agentId);
    }
}
//# sourceMappingURL=memory-service.js.map