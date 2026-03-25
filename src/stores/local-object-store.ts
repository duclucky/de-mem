import fs from "node:fs/promises";
import path from "node:path";
import type { ObjectStore } from "./object-store.js";
import type { StoredObjectRef } from "../types/domain.js";
import { sha256Hex, stableStringify } from "../utils/crypto.js";

export class LocalObjectStore implements ObjectStore {
  constructor(private readonly baseDir: string) {}

  async putJson(key: string, value: unknown): Promise<StoredObjectRef> {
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

  async getJson<T>(key: string): Promise<T> {
    const fullPath = path.join(this.baseDir, "blobs", key);
    const payload = await fs.readFile(fullPath, "utf8");
    return JSON.parse(payload) as T;
  }
}
