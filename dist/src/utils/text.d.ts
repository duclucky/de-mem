export declare function tokenize(text: string): string[];
export declare function lexicalScore(query: string, text: string, tags: string[]): number;
export declare function cosineSimilarity(a?: number[], b?: number[]): number;
export declare function recencyScore(isoDate: string): number;
export declare function previewText(text: string, limit?: number): string;
