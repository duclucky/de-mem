import { CatalogStore } from "../stores/catalog-store.js";
import type { ObjectStore } from "../stores/object-store.js";
import type { MemoryQueryInput, QueryResult } from "../types/domain.js";
export declare class QueryService {
    private readonly catalogStore;
    private readonly objectStore;
    constructor(catalogStore: CatalogStore, objectStore: ObjectStore);
    query(agentId: string, input: MemoryQueryInput): Promise<QueryResult>;
}
