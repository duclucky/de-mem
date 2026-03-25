import fs from "node:fs";
import path from "node:path";

loadDotEnv(path.resolve(".env"));

function loadDotEnv(filePath: string): void {
  if (!fs.existsSync(filePath)) {
    return;
  }
  const raw = fs.readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const index = trimmed.indexOf("=");
    if (index === -1) {
      continue;
    }
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^['\"]|['\"]$/g, "");
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function intEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function stringEnv(name: string, fallback?: string): string | undefined {
  const value = process.env[name];
  return value && value.length > 0 ? value : fallback;
}

function enumEnv<T extends string>(name: string, allowed: readonly T[], fallback: T): T {
  const value = process.env[name];
  if (value && (allowed as readonly string[]).includes(value)) {
    return value as T;
  }
  return fallback;
}

export const config = {
  port: intEnv("APP_PORT", 3000),
  host: stringEnv("APP_HOST", "0.0.0.0")!,
  dataDir: path.resolve(stringEnv("DATA_DIR", "./data")!),
  logLevel: enumEnv("LOG_LEVEL", ["fatal", "error", "warn", "info", "debug", "trace", "silent"], "info"),
  objectStoreDriver: enumEnv("OBJECT_STORE_DRIVER", ["local", "shelby"], "local"),
  anchorDriver: enumEnv("ANCHOR_DRIVER", ["local", "aptos"], "local"),
  shelby: {
    network: enumEnv("SHELBY_NETWORK", ["mainnet", "testnet", "shelbynet"], "testnet"),
    apiKey: stringEnv("SHELBY_API_KEY"),
    privateKey: stringEnv("SHELBY_PRIVATE_KEY"),
    accountAddress: stringEnv("SHELBY_ACCOUNT_ADDRESS"),
    rpcBaseUrl: stringEnv("SHELBY_RPC_BASE_URL", "https://api.testnet.shelby.xyz/shelby")!,
    expirationDays: intEnv("SHELBY_BLOB_EXPIRATION_DAYS", 30),
  },
  aptos: {
    network: enumEnv("APTOS_NETWORK", ["MAINNET", "TESTNET", "DEVNET", "LOCAL"], "TESTNET"),
    nodeUrl: stringEnv("APTOS_NODE_URL"),
    privateKey: stringEnv("APTOS_PRIVATE_KEY"),
    moduleFunction: stringEnv("APTOS_MODULE_FUNCTION"),
  },
} as const;
