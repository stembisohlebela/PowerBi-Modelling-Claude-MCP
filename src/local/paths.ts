import { resolve, sep } from "path";

export function getReportsRoot(): string {
  const root = process.env.LOCAL_REPORTS_DIR?.trim();
  if (!root) {
    throw new Error(
      "LOCAL_REPORTS_DIR is not set. Configure the local reports folder when installing the bundle."
    );
  }
  return resolve(root);
}

export function resolveReportPath(filePath: string): string {
  const root = getReportsRoot();
  const resolved = resolve(root, filePath);
  const rootPrefix = root.endsWith(sep) ? root : root + sep;
  if (resolved !== root && !resolved.startsWith(rootPrefix)) {
    throw new Error("Report path must stay inside the configured reports folder.");
  }
  return resolved;
}
