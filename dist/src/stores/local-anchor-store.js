import fs from "node:fs/promises";
import path from "node:path";
import { sha256Hex } from "../utils/crypto.js";
export class LocalAnchorStore {
    baseDir;
    constructor(baseDir) {
        this.baseDir = baseDir;
    }
    async anchorReceipt(receipt) {
        const txHash = sha256Hex(`${receipt.receiptHash}:${receipt.createdAt}`);
        const line = JSON.stringify({
            txHash,
            receiptHash: receipt.receiptHash,
            agentId: receipt.agentId,
            memoryId: receipt.memoryId,
            anchoredAt: new Date().toISOString(),
        });
        const logPath = path.join(this.baseDir, "anchor-log.ndjson");
        await fs.mkdir(path.dirname(logPath), { recursive: true });
        await fs.appendFile(logPath, `${line}\n`, "utf8");
        return {
            anchorDriver: "local",
            anchored: true,
            anchoredAt: new Date().toISOString(),
            receiptHash: receipt.receiptHash,
            txHash,
            metadata: { logPath },
        };
    }
}
//# sourceMappingURL=local-anchor-store.js.map