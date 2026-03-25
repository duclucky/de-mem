export type MemoryKind = "message" | "summary" | "fact" | "tool" | "embedding" | "artifact";
export interface MemoryIngestInput {
    memoryId?: string;
    sessionId?: string;
    role?: string;
    kind: MemoryKind;
    text: string;
    tags?: string[];
    payload?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
    embedding?: number[];
    source?: string;
    observedAt?: string;
}
export interface MemoryRecord {
    memoryId: string;
    agentId: string;
    sessionId?: string;
    role?: string;
    kind: MemoryKind;
    text: string;
    tags: string[];
    payload?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
    embedding?: number[];
    source: string;
    observedAt: string;
    createdAt: string;
}
export interface StoredObjectRef {
    key: string;
    sizeBytes: number;
    etag: string;
    url?: string;
    provider: "local" | "shelby";
    providerMetadata?: Record<string, unknown>;
}
export interface MemoryReceipt {
    receiptId: string;
    receiptHash: string;
    previousReceiptHash: string | null;
    agentId: string;
    memoryId: string;
    objectKey: string;
    objectEtag: string;
    contentHash: string;
    createdAt: string;
}
export interface AnchoredReceipt {
    anchorDriver: "local" | "aptos";
    anchored: boolean;
    anchoredAt: string;
    receiptHash: string;
    txHash: string;
    explorerUrl?: string;
    metadata?: Record<string, unknown>;
}
export interface MemorySummary {
    memoryId: string;
    agentId: string;
    sessionId?: string;
    role?: string;
    kind: MemoryKind;
    textPreview: string;
    tags: string[];
    source: string;
    observedAt: string;
    createdAt: string;
    contentHash: string;
    objectKey: string;
    objectUrl?: string;
    objectProvider: "local" | "shelby";
    objectEtag: string;
    receiptHash: string;
    previousReceiptHash: string | null;
    anchor?: AnchoredReceipt;
    embeddingDimensions?: number;
}
export interface QueryFilters {
    tagsAny?: string[];
    sessionId?: string;
    kind?: MemoryKind;
    after?: string;
    before?: string;
}
export interface MemoryQueryInput {
    query?: string;
    embedding?: number[];
    topK?: number;
    filters?: QueryFilters;
    includeRaw?: boolean;
}
export interface QueryResultItem {
    score: number;
    lexicalScore: number;
    vectorScore: number;
    recencyScore: number;
    summary: MemorySummary;
    raw?: MemoryRecord;
}
export interface QueryResult {
    agentId: string;
    totalCandidates: number;
    returned: number;
    items: QueryResultItem[];
}
