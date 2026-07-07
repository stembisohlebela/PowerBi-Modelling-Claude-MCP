import { readFileSync, statSync } from "fs";
import { unzipSync, strFromU8 } from "fflate";

export type ZipEntries = Record<string, Uint8Array>;

// VertiPaq binary blob — never text-readable, can be hundreds of MB in large reports
const BINARY_ONLY = new Set(["DataModel"]);

export function readZipArchive(filePath: string): ZipEntries {
  const stat = statSync(filePath);
  if (stat.size > 500 * 1024 * 1024) {
    throw new Error(
      `File too large to inspect (${Math.round(stat.size / 1024 / 1024)} MB). Maximum: 500 MB.`
    );
  }
  const data = new Uint8Array(readFileSync(filePath));
  return unzipSync(data, { filter: (file) => !BINARY_ONLY.has(file.name) });
}

export function readZipText(entries: ZipEntries, path: string): string | null {
  const normalized = path.replace(/\\/g, "/");
  const key =
    Object.keys(entries).find(
      (k) => k.replace(/\\/g, "/").toLowerCase() === normalized.toLowerCase()
    ) ?? null;
  if (!key) return null;
  return strFromU8(entries[key]);
}

export function listZipPaths(entries: ZipEntries): string[] {
  return Object.keys(entries).sort();
}
