import fs from "node:fs/promises";
import path from "node:path";
import type { AnchorStore } from "./anchor-store.js";
import type { AnchoredReceipt, MemoryReceipt } from "../types/domain.js";
import { sha256Hex } from "../utils/crypto.js";

export class LocalAnchorStore implements AnchorStore {
  constructor(private readonly baseDir: string) {}

  async anchorReceipt(receipt: MemoryReceipt): Promise<AnchoredReceipt> {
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
