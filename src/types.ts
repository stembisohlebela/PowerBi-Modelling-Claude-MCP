export type LocalReportKind = "pbix" | "pbit" | "pbip";

export interface LocalReportSummary {
  name: string;
  path: string;
  kind: LocalReportKind;
  sizeBytes: number;
  modifiedAt: string;
}

export interface ReportPageInfo {
  name: string;
  displayName?: string;
  ordinal?: number;
}

export interface ModelTableInfo {
  name: string;
  columns: string[];
}

export interface LocalReportDetail {
  name: string;
  path: string;
  kind: LocalReportKind;
  sizeBytes: number;
  modifiedAt: string;
  pages: ReportPageInfo[];
  tables: ModelTableInfo[];
  notes: string[];
  archiveEntries?: string[];
  pbipManifest?: unknown;
  projectFolders?: string[];
}
