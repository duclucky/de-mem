import type { AnchoredReceipt, MemoryReceipt } from "../types/domain.js";
export interface AnchorStore {
    anchorReceipt(receipt: MemoryReceipt): Promise<AnchoredReceipt>;
}
