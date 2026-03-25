import test from "node:test";
import assert from "node:assert/strict";
import { ReceiptService } from "../src/services/receipt-service.js";
test("receipt chain verifies for append-only sequence", () => {
    const service = new ReceiptService();
    const first = service.createReceipt({
        agentId: "agent-1",
        memoryId: "mem-1",
        objectKey: "agents/agent-1/memories/mem-1.json",
        objectEtag: "etag-1",
        contentHash: "content-1",
        previousReceiptHash: null,
    });
    const second = service.createReceipt({
        agentId: "agent-1",
        memoryId: "mem-2",
        objectKey: "agents/agent-1/memories/mem-2.json",
        objectEtag: "etag-2",
        contentHash: "content-2",
        previousReceiptHash: first.receiptHash,
    });
    const result = service.verifyChain([first, second]);
    assert.equal(result.valid, true);
    assert.equal(result.errors.length, 0);
    assert.equal(result.lastReceiptHash, second.receiptHash);
});
test("receipt chain fails when previous hash is broken", () => {
    const service = new ReceiptService();
    const broken = service.createReceipt({
        agentId: "agent-1",
        memoryId: "mem-2",
        objectKey: "agents/agent-1/memories/mem-2.json",
        objectEtag: "etag-2",
        contentHash: "content-2",
        previousReceiptHash: "bad-hash",
    });
    const result = service.verifyChain([broken]);
    assert.equal(result.valid, false);
    assert.match(result.errors[0], /expected previous hash null/i);
});
//# sourceMappingURL=receipt-service.test.js.map