import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { CatalogStore } from "../src/stores/catalog-store.js";
import { LocalObjectStore } from "../src/stores/local-object-store.js";
import { QueryService } from "../src/services/query-service.js";
async function setup() {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "demem-test-"));
    const objectStore = new LocalObjectStore(tempDir);
    const catalogStore = new CatalogStore(tempDir);
    const rawA = {
        memoryId: "a",
        agentId: "agent-1",
        kind: "fact",
        text: "The user prefers decentralized storage with cryptographic auditability.",
        tags: ["storage", "audit"],
        source: "test",
        observedAt: new Date("2026-01-01T00:00:00.000Z").toISOString(),
        createdAt: new Date("2026-01-01T00:00:00.000Z").toISOString(),
    };
    const rawB = {
        memoryId: "b",
        agentId: "agent-1",
        kind: "fact",
        text: "The user enjoys cinematic mystery storytelling on TikTok.",
        tags: ["content", "tiktok"],
        source: "test",
        observedAt: new Date("2026-01-02T00:00:00.000Z").toISOString(),
        createdAt: new Date("2026-01-02T00:00:00.000Z").toISOString(),
    };
    await objectStore.putJson("agents/agent-1/memories/a.json", rawA);
    await objectStore.putJson("agents/agent-1/memories/b.json", rawB);
    const summaryA = {
        memoryId: "a",
        agentId: "agent-1",
        kind: "fact",
        textPreview: rawA.text,
        tags: rawA.tags,
        source: rawA.source,
        observedAt: rawA.observedAt,
        createdAt: rawA.createdAt,
        contentHash: "content-a",
        objectKey: "agents/agent-1/memories/a.json",
        objectProvider: "local",
        objectEtag: "etag-a",
        receiptHash: "receipt-a",
        previousReceiptHash: null,
    };
    const summaryB = {
        memoryId: "b",
        agentId: "agent-1",
        kind: "fact",
        textPreview: rawB.text,
        tags: rawB.tags,
        source: rawB.source,
        observedAt: rawB.observedAt,
        createdAt: rawB.createdAt,
        contentHash: "content-b",
        objectKey: "agents/agent-1/memories/b.json",
        objectProvider: "local",
        objectEtag: "etag-b",
        receiptHash: "receipt-b",
        previousReceiptHash: "receipt-a",
    };
    await catalogStore.append("agent-1", summaryA, {
        receiptId: "r1",
        receiptHash: "receipt-a",
        previousReceiptHash: null,
        agentId: "agent-1",
        memoryId: "a",
        objectKey: summaryA.objectKey,
        objectEtag: summaryA.objectEtag,
        contentHash: summaryA.contentHash,
        createdAt: summaryA.createdAt,
    });
    await catalogStore.append("agent-1", summaryB, {
        receiptId: "r2",
        receiptHash: "receipt-b",
        previousReceiptHash: "receipt-a",
        agentId: "agent-1",
        memoryId: "b",
        objectKey: summaryB.objectKey,
        objectEtag: summaryB.objectEtag,
        contentHash: summaryB.contentHash,
        createdAt: summaryB.createdAt,
    });
    return { tempDir, objectStore, catalogStore };
}
test("query ranks relevant memory higher", async () => {
    const { objectStore, catalogStore } = await setup();
    const service = new QueryService(catalogStore, objectStore);
    const result = await service.query("agent-1", {
        query: "cryptographic storage audit",
        includeRaw: true,
    });
    assert.equal(result.returned > 0, true);
    assert.equal(result.items[0]?.summary.memoryId, "a");
    assert.match(result.items[0]?.raw?.text ?? "", /cryptographic/i);
});
//# sourceMappingURL=query-service.test.js.map