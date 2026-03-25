import type { AnchorStore } from "./anchor-store.js";
import type { AnchoredReceipt, MemoryReceipt } from "../types/domain.js";
export declare class LocalAnchorStore implements AnchorStore {
    private readonly baseDir;
    constructor(baseDir: string);
    anchorReceipt(receipt: MemoryReceipt): Promise<AnchoredReceipt>;
}
