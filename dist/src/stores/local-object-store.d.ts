import type { ObjectStore } from "./object-store.js";
import type { StoredObjectRef } from "../types/domain.js";
export declare class LocalObjectStore implements ObjectStore {
    private readonly baseDir;
    constructor(baseDir: string);
    putJson(key: string, value: unknown): Promise<StoredObjectRef>;
    getJson<T>(key: string): Promise<T>;
}
