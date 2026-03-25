import { cosineSimilarity, lexicalScore, recencyScore } from "../utils/text.js";
export class QueryService {
    catalogStore;
    objectStore;
    constructor(catalogStore, objectStore) {
        this.catalogStore = catalogStore;
        this.objectStore = objectStore;
    }
    async query(agentId, input) {
        const topK = Math.max(1, Math.min(input.topK ?? 8, 50));
        const summaries = await this.catalogStore.listSummaries(agentId);
        const filtered = summaries.filter((summary) => passesFilters(summary, input));
        const items = [];
        for (const summary of filtered) {
            const raw = input.includeRaw ? await this.objectStore.getJson(summary.objectKey) : undefined;
            const text = raw?.text ?? summary.textPreview;
            const lexical = input.query ? lexicalScore(input.query, text, summary.tags) : 0;
            const vector = input.embedding ? cosineSimilarity(input.embedding, raw?.embedding) : 0;
            const recency = recencyScore(summary.createdAt);
            const score = blendScore({ lexical, vector, recency, hasQuery: Boolean(input.query), hasEmbedding: Boolean(input.embedding) });
            items.push({
                score,
                lexicalScore: lexical,
                vectorScore: vector,
                recencyScore: recency,
                summary,
                raw,
            });
        }
        const ranked = items
            .filter((item) => item.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, topK);
        return {
            agentId,
            totalCandidates: filtered.length,
            returned: ranked.length,
            items: ranked,
        };
    }
}
function passesFilters(summary, input) {
    const filters = input.filters;
    if (!filters) {
        return true;
    }
    if (filters.sessionId && summary.sessionId !== filters.sessionId) {
        return false;
    }
    if (filters.kind && summary.kind !== filters.kind) {
        return false;
    }
    if (filters.after && summary.createdAt < filters.after) {
        return false;
    }
    if (filters.before && summary.createdAt > filters.before) {
        return false;
    }
    if (filters.tagsAny?.length) {
        const set = new Set(summary.tags.map((tag) => tag.toLowerCase()));
        const anyMatch = filters.tagsAny.some((tag) => set.has(tag.toLowerCase()));
        if (!anyMatch) {
            return false;
        }
    }
    return true;
}
function blendScore(input) {
    if (!input.hasQuery && !input.hasEmbedding) {
        return input.recency;
    }
    if (input.hasQuery && input.hasEmbedding) {
        return Number((input.lexical * 0.5 + input.vector * 0.35 + input.recency * 0.15).toFixed(6));
    }
    if (input.hasQuery) {
        return Number((input.lexical * 0.8 + input.recency * 0.2).toFixed(6));
    }
    return Number((input.vector * 0.8 + input.recency * 0.2).toFixed(6));
}
//# sourceMappingURL=query-service.js.map