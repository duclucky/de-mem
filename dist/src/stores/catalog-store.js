import fs from "node:fs/promises";
import path from "node:path";
function emptyCatalog(agentId) {
    return {
        agentId,
        lastReceiptHash: null,
        summaries: [],
        receipts: [],
    };
}
export class CatalogStore {
    baseDir;
    constructor(baseDir) {
        this.baseDir = baseDir;
    }
    catalogPath(agentId) {
        return path.join(this.baseDir, "catalog", `${agentId}.json`);
    }
    async loadCatalog(agentId) {
        const filePath = this.catalogPath(agentId);
        try {
            const raw = await fs.readFile(filePath, "utf8");
            return JSON.parse(raw);
        }
        catch (error) {
            if (error.code === "ENOENT") {
                return emptyCatalog(agentId);
            }
            throw error;
        }
    }
    async saveCatalog(agentId, catalog) {
        const filePath = this.catalogPath(agentId);
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
    }
    async append(agentId, summary, receipt) {
        const catalog = await this.loadCatalog(agentId);
        catalog.lastReceiptHash = receipt.receiptHash;
        catalog.summaries.push(summary);
        catalog.receipts.push(receipt);
        await this.saveCatalog(agentId, catalog);
    }
    async getLastReceiptHash(agentId) {
        const catalog = await this.loadCatalog(agentId);
        return catalog.lastReceiptHash;
    }
    async getSummary(agentId, memoryId) {
        const catalog = await this.loadCatalog(agentId);
        return catalog.summaries.find((item) => item.memoryId === memoryId);
    }
    async listSummaries(agentId) {
        const catalog = await this.loadCatalog(agentId);
        return [...catalog.summaries].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    async getReceipt(agentId, memoryId) {
        const catalog = await this.loadCatalog(agentId);
        return catalog.receipts.find((item) => item.memoryId === memoryId);
    }
    async listReceipts(agentId) {
        const catalog = await this.loadCatalog(agentId);
        return [...catalog.receipts].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
}
//# sourceMappingURL=catalog-store.js.map