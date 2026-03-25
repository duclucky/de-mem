export class VerificationService {
    catalogStore;
    receiptService;
    constructor(catalogStore, receiptService) {
        this.catalogStore = catalogStore;
        this.receiptService = receiptService;
    }
    async verifyAgent(agentId) {
        const receipts = await this.catalogStore.listReceipts(agentId);
        const verification = this.receiptService.verifyChain(receipts);
        return {
            agentId,
            receiptCount: receipts.length,
            ...verification,
        };
    }
}
//# sourceMappingURL=verification-service.js.map