const STOP_WORDS = new Set([
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "he", "in", "is", "it", "its", "of", "on", "that", "the", "to", "was", "were", "will", "with", "this", "those", "these", "or", "if", "but", "not", "we", "you", "they", "i",
]);
export function tokenize(text) {
    return text
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^\p{L}\p{N}\s]+/gu, " ")
        .split(/\s+/)
        .map((part) => part.trim())
        .filter((part) => part.length > 1 && !STOP_WORDS.has(part));
}
export function lexicalScore(query, text, tags) {
    const q = tokenize(query);
    if (q.length === 0) {
        return 0;
    }
    const docTokens = tokenize(`${text} ${(tags ?? []).join(" ")}`);
    if (docTokens.length === 0) {
        return 0;
    }
    const tokenCounts = new Map();
    for (const token of docTokens) {
        tokenCounts.set(token, (tokenCounts.get(token) ?? 0) + 1);
    }
    let hits = 0;
    let tfScore = 0;
    for (const token of q) {
        const count = tokenCounts.get(token) ?? 0;
        if (count > 0) {
            hits += 1;
            tfScore += Math.min(1, count / 3);
        }
    }
    const coverage = hits / q.length;
    const density = tfScore / q.length;
    return Number((0.7 * coverage + 0.3 * density).toFixed(6));
}
export function cosineSimilarity(a, b) {
    if (!a || !b || a.length === 0 || b.length === 0 || a.length !== b.length) {
        return 0;
    }
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i += 1) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    if (normA === 0 || normB === 0) {
        return 0;
    }
    return Number((dot / (Math.sqrt(normA) * Math.sqrt(normB))).toFixed(6));
}
export function recencyScore(isoDate) {
    const now = Date.now();
    const ts = new Date(isoDate).getTime();
    if (Number.isNaN(ts)) {
        return 0;
    }
    const ageDays = Math.max(0, (now - ts) / (1000 * 60 * 60 * 24));
    return Number((1 / (1 + ageDays / 14)).toFixed(6));
}
export function previewText(text, limit = 180) {
    const normalized = text.replace(/\s+/g, " ").trim();
    return normalized.length <= limit ? normalized : `${normalized.slice(0, limit - 1)}…`;
}
//# sourceMappingURL=text.js.map