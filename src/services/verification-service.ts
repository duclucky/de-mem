import { CatalogStore } from "../stores/catalog-store.js";
import { ReceiptService } from "./receipt-service.js";

export class VerificationService {
  constructor(
    private readonly catalogStore: CatalogStore,
    private readonly receiptService: ReceiptService,
  ) {}

  async verifyAgent(agentId: string) {
    const receipts = await this.catalogStore.listReceipts(agentId);
    const verification = this.receiptService.verifyChain(receipts);
    return {
      agentId,
      receiptCount: receipts.length,
      ...verification,
    };
  }
}
