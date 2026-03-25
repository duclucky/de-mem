import type { MemoryReceipt } from "../types/domain.js";
interface ReceiptInput {
    agentId: string;
    memoryId: string;
    objectKey: string;
    objectEtag: string;
    contentHash: string;
    previousReceiptHash: string | null;
}
export declare class ReceiptService {
    createReceipt(input: ReceiptInput): MemoryReceipt;
    verifyChain(receipts: MemoryReceipt[]): {
        valid: boolean;
        errors: string[];
        lastReceiptHash: string | null;
    };
}
export {};
