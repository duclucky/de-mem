import type { StoredObjectRef } from "../types/domain.js";
export interface ObjectStore {
    putJson(key: string, value: unknown): Promise<StoredObjectRef>;
    getJson<T>(key: string): Promise<T>;
}
