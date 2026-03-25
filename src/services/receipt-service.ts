import type { MemoryReceipt } from "../types/domain.js";
import { randomId, sha256Hex, stableStringify } from "../utils/crypto.js";

interface ReceiptInput {
  agentId: string;
  memoryId: string;
  objectKey: string;
  objectEtag: string;
  contentHash: string;
  previousReceiptHash: string | null;
}

export class ReceiptService {
  createReceipt(input: ReceiptInput): MemoryReceipt {
    const createdAt = new Date().toISOString();
    const receiptId = randomId("receipt");

    const basis = stableStringify({
      receiptId,
      previousReceiptHash: input.previousReceiptHash,
      agentId: input.agentId,
      memoryId: input.memoryId,
      objectKey: input.objectKey,
      objectEtag: input.objectEtag,
      contentHash: input.contentHash,
      createdAt,
    });

    return {
      receiptId,
      receiptHash: sha256Hex(basis),
      previousReceiptHash: input.previousReceiptHash,
      agentId: input.agentId,
      memoryId: input.memoryId,
      objectKey: input.objectKey,
      objectEtag: input.objectEtag,
      contentHash: input.contentHash,
      createdAt,
    };
  }

  verifyChain(receipts: MemoryReceipt[]): { valid: boolean; errors: string[]; lastReceiptHash: string | null } {
    const errors: string[] = [];
    let previous: string | null = null;

    for (const receipt of receipts.sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
      if (receipt.previousReceiptHash !== previous) {
        errors.push(
          `Receipt ${receipt.memoryId} expected previous hash ${previous ?? "null"} but found ${receipt.previousReceiptHash ?? "null"}.`,
        );
      }
      previous = receipt.receiptHash;
    }

    return {
      valid: errors.length === 0,
      errors,
      lastReceiptHash: previous,
    };
  }
}
