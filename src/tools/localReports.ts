/**
 * Tools for local Power BI files (.pbix, .pbip, .pbit) — no Azure or cloud API.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { inspectPbip } from "../local/pbipReader.js";
import { inspectPbixOrPbit } from "../local/pbixReader.js";
import { getReportsRoot, resolveReportPath } from "../local/paths.js";
import { listLocalReports } from "../local/scan.js";
import { ok, err } from "../helpers.js";

export function registerLocalReportTools(server: McpServer): void {
  server.tool(
    "list_local_reports",
    "List Power BI report files (.pbix, .pbip, .pbit) under the configured local reports folder. No cloud sign-in required.",
    {
      max_depth: z
        .number()
        .int()
        .min(1)
        .max(20)
        .optional()
        .describe("How many folder levels to scan (default 8)"),
    },
    async ({ max_depth }) => {
      try {
        const root = getReportsRoot();
        const reports = listLocalReports(max_depth ?? 8);
        return ok({
          root,
          count: reports.length,
          reports,
        });
      } catch (e) {
        return err(e instanceof Error ? e.message : String(e));
      }
    }
  );

  server.tool(
    "get_local_report",
    "Read metadata from a local Power BI file: report pages, model tables (from .pbip/.pbit), and archive contents. Does not run DAX against live data in .pbix unless saved as .pbip/.pbit with readable schema.",
    {
      file_path: z
        .string()
        .describe(
          "Path to the report relative to the configured folder, e.g. Sales/Monthly.pbix"
        ),
    },
    async ({ file_path }) => {
      try {
        const absolute = resolveReportPath(file_path);
        const lower = absolute.toLowerCase();

        if (lower.endsWith(".pbip")) {
          return ok(inspectPbip(absolute));
        }
        if (lower.endsWith(".pbix")) {
          return ok(inspectPbixOrPbit(absolute, "pbix"));
        }
        if (lower.endsWith(".pbit")) {
          return ok(inspectPbixOrPbit(absolute, "pbit"));
        }

        return err("file_path must end with .pbix, .pbip, or .pbit");
      } catch (e) {
        return err(e instanceof Error ? e.message : String(e));
      }
    }
  );

  server.tool(
    "list_local_model_tables",
    "List tables and columns from a local .pbip or .pbit file (readable model metadata). .pbix files usually cannot expose tables without Power BI Desktop.",
    {
      file_path: z.string().describe("Relative path to .pbip or .pbit"),
    },
    async ({ file_path }) => {
      try {
        const absolute = resolveReportPath(file_path);
        const lower = absolute.toLowerCase();

        let tables: Array<{ name: string; columns: string[] }> = [];
        const notes: string[] = [];

        if (lower.endsWith(".pbip")) {
          tables = inspectPbip(absolute).tables;
        } else if (lower.endsWith(".pbit")) {
          tables = inspectPbixOrPbit(absolute, "pbit").tables;
        } else if (lower.endsWith(".pbix")) {
          return err(
            ".pbix files do not expose readable table metadata on disk. Save the report as a Power BI Project (.pbip) or template (.pbit) for model metadata."
          );
        } else {
          return err("file_path must end with .pbip or .pbit (or use get_local_report for .pbix)");
        }

        return ok({
          file_path,
          table_count: tables.length,
          tables,
          notes,
        });
      } catch (e) {
        return err(e instanceof Error ? e.message : String(e));
      }
    }
  );
}
