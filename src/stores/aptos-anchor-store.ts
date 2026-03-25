import type { AnchorStore } from "./anchor-store.js";
import type { AnchoredReceipt, MemoryReceipt } from "../types/domain.js";

interface AptosAnchorOptions {
  network: "MAINNET" | "TESTNET" | "DEVNET" | "LOCAL";
  nodeUrl?: string;
  privateKey?: string;
  moduleFunction?: string;
}

export class AptosAnchorStore implements AnchorStore {
  constructor(private readonly options: AptosAnchorOptions) {}

  async anchorReceipt(receipt: MemoryReceipt): Promise<AnchoredReceipt> {
    if (!this.options.privateKey || !this.options.moduleFunction) {
      throw new Error("Aptos anchoring requires APTOS_PRIVATE_KEY and APTOS_MODULE_FUNCTION.");
    }

    const aptosSdk = (await import("@aptos-labs/ts-sdk")) as Record<string, any>;
    const networkMap = {
      MAINNET: aptosSdk.Network.MAINNET,
      TESTNET: aptosSdk.Network.TESTNET,
      DEVNET: aptosSdk.Network.DEVNET,
      LOCAL: aptosSdk.Network.LOCAL,
    } as const;

    const config = new aptosSdk.AptosConfig({
      network: networkMap[this.options.network],
      fullnode: this.options.nodeUrl,
    });

    const aptos = new aptosSdk.Aptos(config);
    const account = new aptosSdk.Ed25519Account({
      privateKey: new aptosSdk.Ed25519PrivateKey(this.options.privateKey),
    });

    const pending = await aptos.signAndSubmitTransaction({
      signer: account,
      data: {
        function: this.options.moduleFunction,
        functionArguments: [receipt.agentId, receipt.memoryId, receipt.receiptHash],
      },
    });

    const executed = await aptos.waitForTransaction({ transactionHash: pending.hash });

    return {
      anchorDriver: "aptos",
      anchored: true,
      anchoredAt: new Date().toISOString(),
      receiptHash: receipt.receiptHash,
      txHash: pending.hash,
      explorerUrl: `https://explorer.aptoslabs.com/txn/${pending.hash}?network=${this.options.network.toLowerCase()}`,
      metadata: {
        executed,
        function: this.options.moduleFunction,
      },
    };
  }
}
