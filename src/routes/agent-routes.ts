import type { IncomingMessage, ServerResponse } from "node:http";
import { URL } from "node:url";
import type { AppServices } from "../app.js";

export async function handleApiRequest(
  req: IncomingMessage,
  res: ServerResponse,
  services: AppServices,
): Promise<void> {
  setCors(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const pathname = url.pathname;

  try {
    if (req.method === "GET" && pathname === "/health") {
      return sendJson(res, 200, { ok: true, service: "demem-api", now: new Date().toISOString() });
    }

    let match = pathname.match(/^\/v1\/agents\/([^/]+)\/memories$/);
    if (match && req.method === "POST") {
      const body = await readJsonBody(req);
      validateIngestBody(body);
      const result = await services.memoryService.ingest(decodeURIComponent(match[1]), body);
      return sendJson(res, 201, result);
    }
    if (match && req.method === "GET") {
      const agentId = decodeURIComponent(match[1]);
      const items = await services.memoryService.listMemories(agentId);
      return sendJson(res, 200, { agentId, items });
    }

    match = pathname.match(/^\/v1\/agents\/([^/]+)\/memories\/([^/]+)$/);
    if (match && req.method === "GET") {
      const agentId = decodeURIComponent(match[1]);
      const memoryId = decodeURIComponent(match[2]);
      const result = await services.memoryService.getMemory(agentId, memoryId);
      if (!result) {
        return sendJson(res, 404, { error: "Memory not found." });
      }
      return sendJson(res, 200, result);
    }

    match = pathname.match(/^\/v1\/agents\/([^/]+)\/query$/);
    if (match && req.method === "POST") {
      const agentId = decodeURIComponent(match[1]);
      const body = await readJsonBody(req);
      validateQueryBody(body);
      const result = await services.queryService.query(agentId, body);
      return sendJson(res, 200, result);
    }

    match = pathname.match(/^\/v1\/agents\/([^/]+)\/receipts$/);
    if (match && req.method === "GET") {
      const agentId = decodeURIComponent(match[1]);
      const items = await services.memoryService.listReceipts(agentId);
      return sendJson(res, 200, { agentId, items });
    }

    match = pathname.match(/^\/v1\/agents\/([^/]+)\/receipts\/([^/]+)$/);
    if (match && req.method === "GET") {
      const agentId = decodeURIComponent(match[1]);
      const memoryId = decodeURIComponent(match[2]);
      const receipt = await services.memoryService.getReceipt(agentId, memoryId);
      if (!receipt) {
        return sendJson(res, 404, { error: "Receipt not found." });
      }
      return sendJson(res, 200, receipt);
    }

    match = pathname.match(/^\/v1\/agents\/([^/]+)\/verify$/);
    if (match && req.method === "GET") {
      const agentId = decodeURIComponent(match[1]);
      const result = await services.verificationService.verifyAgent(agentId);
      return sendJson(res, 200, result);
    }

    return sendJson(res, 404, { error: "Route not found." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error.";
    return sendJson(res, 400, { error: message });
  }
}

function setCors(res: ServerResponse): void {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  const payload = JSON.stringify(body, null, 2);
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(payload);
}

async function readJsonBody(req: IncomingMessage): Promise<any> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) {
    return {};
  }
  return JSON.parse(raw);
}

function validateIngestBody(body: any): void {
  if (!body || typeof body !== "object") {
    throw new Error("Request body must be a JSON object.");
  }
  if (typeof body.kind !== "string") {
    throw new Error("Field 'kind' is required.");
  }
  if (typeof body.text !== "string" || body.text.trim().length === 0) {
    throw new Error("Field 'text' is required.");
  }
  const allowedKinds = new Set(["message", "summary", "fact", "tool", "embedding", "artifact"]);
  if (!allowedKinds.has(body.kind)) {
    throw new Error(`Invalid memory kind: ${body.kind}`);
  }
  if (body.tags && !Array.isArray(body.tags)) {
    throw new Error("Field 'tags' must be an array of strings.");
  }
  if (body.embedding && (!Array.isArray(body.embedding) || !body.embedding.every((item: unknown) => typeof item === "number"))) {
    throw new Error("Field 'embedding' must be an array of numbers.");
  }
}

function validateQueryBody(body: any): void {
  if (!body || typeof body !== "object") {
    throw new Error("Request body must be a JSON object.");
  }
  if (body.topK !== undefined && (!Number.isInteger(body.topK) || body.topK < 1 || body.topK > 50)) {
    throw new Error("Field 'topK' must be an integer between 1 and 50.");
  }
  if (body.embedding && (!Array.isArray(body.embedding) || !body.embedding.every((item: unknown) => typeof item === "number"))) {
    throw new Error("Field 'embedding' must be an array of numbers.");
  }
}
