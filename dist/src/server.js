import http from "node:http";
import { createServices } from "./app.js";
import { config } from "./config.js";
import { handleApiRequest } from "./routes/agent-routes.js";
const services = createServices();
const server = http.createServer(async (req, res) => {
    await handleApiRequest(req, res, services);
});
server.listen(config.port, config.host, () => {
    console.log(`[DeMem] listening on http://${config.host}:${config.port}`);
    console.log(`[DeMem] object store: ${config.objectStoreDriver}`);
    console.log(`[DeMem] anchor store: ${config.anchorDriver}`);
});
//# sourceMappingURL=server.js.map