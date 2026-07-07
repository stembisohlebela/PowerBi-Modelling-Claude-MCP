// === Stdio safety: redirect console.log FIRST ===
console.log = (...args: unknown[]) => console.error(...args);

// === Global error handlers ===
process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
  process.exit(1);
});

process.on("SIGTERM", () => process.exit(0));
process.on("SIGINT", () => process.exit(0));

// === Imports ===
import { readFileSync } from "fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { registerLocalReportTools } from "./tools/localReports.js";

// === Version from package.json ===
const pkg = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8")
) as { name: string; version: string };

// === Server setup ===
const server = new McpServer({
  name: "powerbi-mcp",
  version: pkg.version,
});

// === Register tools (local files only — no Azure / Power BI Service) ===
registerLocalReportTools(server);

// === Connect transport ===
async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`${pkg.name} v${pkg.version} running on stdio (local reports)`);
}

main().catch((fatalErr) => {
  console.error("Fatal:", fatalErr);
  process.exit(1);
});
