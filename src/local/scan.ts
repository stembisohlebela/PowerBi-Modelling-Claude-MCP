import { readdirSync, statSync } from "fs";
import { basename, extname, join, relative } from "path";
import type { LocalReportKind, LocalReportSummary } from "../types.js";
import { getReportsRoot } from "./paths.js";

const SUPPORTED_EXT = new Set([".pbix", ".pbit", ".pbip"]);

function scanDir(
  dir: string,
  root: string,
  results: LocalReportSummary[],
  depth: number,
  maxDepth: number
): void {
  if (depth > maxDepth) return;

  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }

  for (const name of entries) {
    const full = join(dir, name);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }

    if (st.isDirectory()) {
      scanDir(full, root, results, depth + 1, maxDepth);
      continue;
    }

    const ext = extname(name).toLowerCase();
    if (!SUPPORTED_EXT.has(ext)) continue;

    const kind = ext.slice(1) as LocalReportKind;
    results.push({
      name: basename(name, ext),
      path: relative(root, full).replace(/\\/g, "/"),
      kind,
      sizeBytes: st.size,
      modifiedAt: st.mtime.toISOString(),
    });
  }
}

export function listLocalReports(maxDepth = 8): LocalReportSummary[] {
  const root = getReportsRoot();
  const results: LocalReportSummary[] = [];
  scanDir(root, root, results, 0, maxDepth);
  results.sort((a, b) => a.path.localeCompare(b.path));
  return results;
}
