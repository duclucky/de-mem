import type { ObjectStore } from "./object-store.js";
import type { StoredObjectRef } from "../types/domain.js";
import { sha256Hex, stableStringify } from "../utils/crypto.js";

interface ShelbyOptions {
  network: "mainnet" | "testnet" | "shelbynet";
  apiKey?: string;
  privateKey?: string;
  accountAddress?: string;
  rpcBaseUrl: string;
  expirationDays: number;
}

function encodeBlobKey(key: string): string {
  return key
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

export class ShelbyObjectStore implements ObjectStore {
  constructor(private readonly options: ShelbyOptions) {}

  async putJson(key: string, value: unknown): Promise<StoredObjectRef> {
    if (!this.options.apiKey || !this.options.privateKey) {
      throw new Error("Shelby storage requires SHELBY_API_KEY and SHELBY_PRIVATE_KEY.");
    }

    const payload = `${stableStringify(value)}\n`;
    const contentHash = sha256Hex(payload);

    const sdk = (await import("@shelby-protocol/sdk/node")) as Record<string, any>;
    const aptosSdk = (await import("@aptos-labs/ts-sdk")) as Record<string, any>;

    const networkMap = {
      mainnet: aptosSdk.Network.MAINNET,
      testnet: aptosSdk.Network.TESTNET,
      shelbynet: aptosSdk.Network.TESTNET,
    } as const;

    const client = new sdk.ShelbyNodeClient({
      network: networkMap[this.options.network],
      apiKey: this.options.apiKey,
    });

    const signer = new aptosSdk.Ed25519Account({
      privateKey: new aptosSdk.Ed25519PrivateKey(this.options.privateKey),
    });

    const expirationMicros = (Date.now() + this.options.expirationDays * 24 * 60 * 60 * 1000) * 1000;
    const uploadResponse = await client.upload({
      blobData: new Uint8Array(Buffer.from(payload, "utf8")),
      signer,
      blobName: key,
      expirationMicros,
    });

    const accountAddress = this.options.accountAddress ?? signer.accountAddress.toString();
    const url = `${this.options.rpcBaseUrl}/v1/blobs/${accountAddress}/${encodeBlobKey(key)}`;

    return {
      key,
      sizeBytes: Buffer.byteLength(payload),
      etag: contentHash,
      url,
      provider: "shelby",
      providerMetadata: {
        uploadResponse,
        accountAddress,
        rpcBaseUrl: this.options.rpcBaseUrl,
      },
    };
  }

  async getJson<T>(key: string): Promise<T> {
    const accountAddress = this.options.accountAddress;
    if (!accountAddress) {
      throw new Error("Shelby reads require SHELBY_ACCOUNT_ADDRESS.");
    }

    const url = `${this.options.rpcBaseUrl}/v1/blobs/${accountAddress}/${encodeBlobKey(key)}`;
    const response = await fetch(url, {
      headers: this.options.apiKey ? { "x-api-key": this.options.apiKey } : undefined,
    });

    if (!response.ok) {
      throw new Error(`Shelby read failed for ${key}: ${response.status} ${response.statusText}`);
    }

    return (await response.json()) as T;
  }
}
