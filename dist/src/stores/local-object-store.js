import fs from "node:fs/promises";
import path from "node:path";
import { sha256Hex, stableStringify } from "../utils/crypto.js";
export class LocalObjectStore {
    baseDir;
    constructor(baseDir) {
        this.baseDir = baseDir;
    }
    async putJson(key, value) {
        const fullPath = path.join(this.baseDir, "blobs", key);
        await fs.mkdir(path.dirname(fullPath), { recursive: true });
        const payload = `${stableStringify(value)}\n`;
        await fs.writeFile(fullPath, payload, "utf8");
        return {
            key,
            sizeBytes: Buffer.byteLength(payload),
            etag: sha256Hex(payload),
            url: `file://${fullPath}`,
            provider: "local",
        };
    }
    async getJson(key) {
        const fullPath = path.join(this.baseDir, "blobs", key);
        const payload = await fs.readFile(fullPath, "utf8");
        return JSON.parse(payload);
    }
}
//# sourceMappingURL=local-object-store.js.map