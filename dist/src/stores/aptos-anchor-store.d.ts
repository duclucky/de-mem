import type { AnchorStore } from "./anchor-store.js";
import type { AnchoredReceipt, MemoryReceipt } from "../types/domain.js";
interface AptosAnchorOptions {
    network: "MAINNET" | "TESTNET" | "DEVNET" | "LOCAL";
    nodeUrl?: string;
    privateKey?: string;
    moduleFunction?: string;
}
export declare class AptosAnchorStore implements AnchorStore {
    private readonly options;
    constructor(options: AptosAnchorOptions);
    anchorReceipt(receipt: MemoryReceipt): Promise<AnchoredReceipt>;
}
export {};
