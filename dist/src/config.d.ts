export declare const config: {
    readonly port: number;
    readonly host: string;
    readonly dataDir: string;
    readonly logLevel: "fatal" | "error" | "warn" | "info" | "debug" | "trace" | "silent";
    readonly objectStoreDriver: "local" | "shelby";
    readonly anchorDriver: "local" | "aptos";
    readonly shelby: {
        readonly network: "mainnet" | "testnet" | "shelbynet";
        readonly apiKey: string | undefined;
        readonly privateKey: string | undefined;
        readonly accountAddress: string | undefined;
        readonly rpcBaseUrl: string;
        readonly expirationDays: number;
    };
    readonly aptos: {
        readonly network: "MAINNET" | "TESTNET" | "DEVNET" | "LOCAL";
        readonly nodeUrl: string | undefined;
        readonly privateKey: string | undefined;
        readonly moduleFunction: string | undefined;
    };
};
