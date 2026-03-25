import path from "node:path";
import type { AnchorStore } from "../stores/anchor-store.js";
import { CatalogStore } from "../stores/catalog-store.js";
import type { ObjectStore } from "../stores/object-store.js";
import type { MemoryIngestInput, MemoryRecord, MemorySummary } from "../types/domain.js";
import { randomId, sha256Hex, stableStringify } from "../utils/crypto.js";
import { previewText } from "../utils/text.js";
import { ReceiptService } from "./receipt-service.js";

export class MemoryService {
  constructor(
    private readonly objectStore: ObjectStore,
    private readonly catalogStore: CatalogStore,
    private readonly receiptService: ReceiptService,
    private readonly anchorStore: AnchorStore,
  ) {}

  async ingest(agentId: string, input: MemoryIngestInput): Promise<{ summary: MemorySummary; raw: MemoryRecord }> {
    const memoryId = input.memoryId ?? randomId("mem");
    const now = new Date().toISOString();
    const raw: MemoryRecord = {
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

    const summary: MemorySummary = {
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

  async getMemory(agentId: string, memoryId: string): Promise<{ summary: MemorySummary; raw: MemoryRecord } | null> {
    const summary = await this.catalogStore.getSummary(agentId, memoryId);
    if (!summary) {
      return null;
    }
    const raw = await this.objectStore.getJson<MemoryRecord>(summary.objectKey);
    return { summary, raw };
  }

  async listMemories(agentId: string): Promise<MemorySummary[]> {
    const summaries = await this.catalogStore.listSummaries(agentId);
    return summaries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getReceipt(agentId: string, memoryId: string) {
    return this.catalogStore.getReceipt(agentId, memoryId);
  }

  async listReceipts(agentId: string) {
    return this.catalogStore.listReceipts(agentId);
  }
}
