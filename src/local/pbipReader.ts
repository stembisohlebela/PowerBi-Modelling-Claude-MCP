import { readdirSync, readFileSync, statSync } from "fs";
import type { Dirent } from "fs";
import { basename, dirname, extname, join } from "path";
import type { LocalReportDetail, ModelTableInfo, ReportPageInfo } from "../types.js";

function findFiles(dir: string, fileName: string, maxDepth = 6): string[] {
  const results: string[] = [];
  function walk(current: string, depth: number): void {
    if (depth > maxDepth) return;
    let entries: Dirent[];
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = join(current, entry.name);
      if (entry.name === fileName) {
        results.push(full);
      }
      if (entry.isDirectory()) {
        walk(full, depth + 1);
      }
    }
  }
  walk(dir, 0);
  return results;
}

function parseTmdlTables(tmdlText: string): ModelTableInfo[] {
  const tables: ModelTableInfo[] = [];
  const tableRegex = /^\s*table\s+([^\s{]+)/gim;
  let match: RegExpExecArray | null;
  const tableStarts: Array<{ name: string; index: number }> = [];
  while ((match = tableRegex.exec(tmdlText)) !== null) {
    tableStarts.push({ name: match[1].replace(/^'|'$/g, ""), index: match.index });
  }
  for (let i = 0; i < tableStarts.length; i++) {
    const start = tableStarts[i].index;
    const end = tableStarts[i + 1]?.index ?? tmdlText.length;
    const block = tmdlText.slice(start, end);
    const colRegex = /^\s*column\s+([^\s=]+)/gim;
    const columns: string[] = [];
    let colMatch: RegExpExecArray | null;
    while ((colMatch = colRegex.exec(block)) !== null) {
      columns.push(colMatch[1].replace(/^'|'$/g, ""));
    }
    tables.push({ name: tableStarts[i].name, columns });
  }
  return tables;
}

export function inspectPbip(pbipFilePath: string): LocalReportDetail {
  const st = statSync(pbipFilePath);
  const projectDir = dirname(pbipFilePath);
  const notes: string[] = [];

  let pbipManifest: unknown;
  try {
    pbipManifest = JSON.parse(readFileSync(pbipFilePath, "utf8"));
  } catch {
    notes.push("Could not parse .pbip manifest JSON.");
  }

  const projectFolders = readdirSync(projectDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);

  // Pages live in individual page.json files under .Report/definition/pages/<guid>/page.json
  const pages: ReportPageInfo[] = [];
  for (const pagePath of findFiles(projectDir, "page.json")) {
    if (!pagePath.replace(/\\/g, "/").includes("/definition/pages/")) continue;
    try {
      const data = JSON.parse(readFileSync(pagePath, "utf8")) as {
        name?: string;
        displayName?: string;
        ordinal?: number;
      };
      if (data.name || data.displayName) {
        pages.push({
          name: data.name ?? "Page",
          displayName: data.displayName,
          ordinal: data.ordinal,
        });
      }
    } catch {
      // skip malformed page.json
    }
  }
  pages.sort((a, b) => (a.ordinal ?? 0) - (b.ordinal ?? 0));

  const tables: ModelTableInfo[] = [];
  const tmdlPaths = [
    ...findFiles(projectDir, "model.tmdl"),
    ...findFiles(projectDir, "database.tmdl"),
  ];
  for (const tmdlPath of tmdlPaths) {
    try {
      tables.push(...parseTmdlTables(readFileSync(tmdlPath, "utf8")));
    } catch {
      notes.push(`Failed to read TMDL: ${tmdlPath}`);
    }
  }

  if (tables.length === 0) {
    notes.push(
      "No model.tmdl/database.tmdl found. Open the project in Power BI Desktop to refresh the semantic model folder."
    );
  }

  notes.push(
    "DAX queries against live data require Power BI Desktop with this report open (local Analysis Services). This bundle reads files only."
  );

  return {
    name: basename(pbipFilePath, extname(pbipFilePath)),
    path: pbipFilePath,
    kind: "pbip",
    sizeBytes: st.size,
    modifiedAt: st.mtime.toISOString(),
    pages,
    tables,
    notes,
    pbipManifest,
    projectFolders,
  };
}
