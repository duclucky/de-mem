import type { ObjectStore } from "./object-store.js";
import type { StoredObjectRef } from "../types/domain.js";
interface ShelbyOptions {
    network: "mainnet" | "testnet" | "shelbynet";
    apiKey?: string;
    privateKey?: string;
    accountAddress?: string;
    rpcBaseUrl: string;
    expirationDays: number;
}
export declare class ShelbyObjectStore implements ObjectStore {
    private readonly options;
    constructor(options: ShelbyOptions);
    putJson(key: string, value: unknown): Promise<StoredObjectRef>;
    getJson<T>(key: string): Promise<T>;
}
export {};
