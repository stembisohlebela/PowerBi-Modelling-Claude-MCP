import { statSync } from "fs";
import { basename, extname } from "path";
import { listZipPaths, readZipArchive, readZipText } from "./pbixArchive.js";
import type { LocalReportDetail, ModelTableInfo, ReportPageInfo } from "../types.js";

export type { LocalReportKind, LocalReportSummary } from "../types.js";

function parseLayoutPages(layoutJson: string): ReportPageInfo[] {
  try {
    const layout = JSON.parse(layoutJson) as {
      sections?: Array<{
        name?: string;
        displayName?: string;
        ordinal?: number;
      }>;
    };
    const sections = layout.sections ?? [];
    return sections.map((s, i) => ({
      name: s.name ?? `Page${i + 1}`,
      displayName: s.displayName,
      ordinal: s.ordinal ?? i,
    }));
  } catch {
    return [];
  }
}

function parseDataModelSchema(schemaJson: string): ModelTableInfo[] {
  try {
    const schema = JSON.parse(schemaJson) as {
      model?: {
        tables?: Array<{
          name?: string;
          columns?: Array<{ name?: string }>;
        }>;
      };
    };
    const tables = schema.model?.tables ?? [];
    return tables
      .filter((t) => t.name)
      .map((t) => ({
        name: t.name!,
        columns: (t.columns ?? [])
          .map((c) => c.name)
          .filter((n): n is string => Boolean(n)),
      }));
  } catch {
    return [];
  }
}

export function inspectPbixOrPbit(
  filePath: string,
  kind: "pbix" | "pbit"
): LocalReportDetail {
  const st = statSync(filePath);
  const entries = readZipArchive(filePath);
  const notes: string[] = [];

  const layoutText = readZipText(entries, "Report/Layout");
  const pages = layoutText ? parseLayoutPages(layoutText) : [];

  let tables: ModelTableInfo[] = [];
  const schemaText =
    readZipText(entries, "DataModelSchema") ??
    readZipText(entries, "DataModelSchema.json");
  if (schemaText) {
    tables = parseDataModelSchema(schemaText);
  } else if (kind === "pbix") {
    notes.push(
      "Table metadata is inside the compressed DataModel (not readable from .pbix on disk). " +
        "Save as .pbip or .pbit, or open in Power BI Desktop to query data with DAX."
    );
  }

  if (kind === "pbit" && tables.length === 0) {
    notes.push("No DataModelSchema found in this .pbit file.");
  }

  return {
    name: basename(filePath, extname(filePath)),
    path: filePath,
    kind,
    sizeBytes: st.size,
    modifiedAt: st.mtime.toISOString(),
    archiveEntries: listZipPaths(entries),
    pages,
    tables,
    notes,
  };
}
