import fs from "node:fs/promises";
import path from "node:path";
import type { MemoryReceipt, MemorySummary } from "../types/domain.js";

interface AgentCatalog {
  agentId: string;
  lastReceiptHash: string | null;
  summaries: MemorySummary[];
  receipts: MemoryReceipt[];
}

function emptyCatalog(agentId: string): AgentCatalog {
  return {
    agentId,
    lastReceiptHash: null,
    summaries: [],
    receipts: [],
  };
}

export class CatalogStore {
  constructor(private readonly baseDir: string) {}

  private catalogPath(agentId: string): string {
    return path.join(this.baseDir, "catalog", `${agentId}.json`);
  }

  private async loadCatalog(agentId: string): Promise<AgentCatalog> {
    const filePath = this.catalogPath(agentId);
    try {
      const raw = await fs.readFile(filePath, "utf8");
      return JSON.parse(raw) as AgentCatalog;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return emptyCatalog(agentId);
      }
      throw error;
    }
  }

  private async saveCatalog(agentId: string, catalog: AgentCatalog): Promise<void> {
    const filePath = this.catalogPath(agentId);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
  }

  async append(agentId: string, summary: MemorySummary, receipt: MemoryReceipt): Promise<void> {
    const catalog = await this.loadCatalog(agentId);
    catalog.lastReceiptHash = receipt.receiptHash;
    catalog.summaries.push(summary);
    catalog.receipts.push(receipt);
    await this.saveCatalog(agentId, catalog);
  }

  async getLastReceiptHash(agentId: string): Promise<string | null> {
    const catalog = await this.loadCatalog(agentId);
    return catalog.lastReceiptHash;
  }

  async getSummary(agentId: string, memoryId: string): Promise<MemorySummary | undefined> {
    const catalog = await this.loadCatalog(agentId);
    return catalog.summaries.find((item) => item.memoryId === memoryId);
  }

  async listSummaries(agentId: string): Promise<MemorySummary[]> {
    const catalog = await this.loadCatalog(agentId);
    return [...catalog.summaries].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async getReceipt(agentId: string, memoryId: string): Promise<MemoryReceipt | undefined> {
    const catalog = await this.loadCatalog(agentId);
    return catalog.receipts.find((item) => item.memoryId === memoryId);
  }

  async listReceipts(agentId: string): Promise<MemoryReceipt[]> {
    const catalog = await this.loadCatalog(agentId);
    return [...catalog.receipts].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }
}
