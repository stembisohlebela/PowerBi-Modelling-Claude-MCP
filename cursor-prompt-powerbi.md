# Cursor / Claude Context — powerbi-mcpb (local)

## Project Purpose
MCP Bundle for **local** Power BI files on disk (`.pbix`, `.pbip`, `.pbit`). No Azure, no `api.powerbi.com`, no sign-in.

## Key Files
- `src/index.ts` — Entry point; registers local tools only
- `src/local/scan.ts` — Discover reports under `LOCAL_REPORTS_DIR`
- `src/local/pbixReader.ts` — Unzip and read `.pbix` / `.pbit`
- `src/local/pbipReader.ts` — Read `.pbip` project + TMDL
- `src/tools/localReports.ts` — MCP tools

## Install config
- `manifest.json` → `user_config.local_reports_folder` → env `LOCAL_REPORTS_DIR`

## Limitations
- Closed `.pbix`: pages yes, tables usually no (compressed DataModel)
- No DAX execution against live model without Power BI Desktop
- Prefer `.pbip` for full metadata

## Build
```bash
npm run build && npm run bundle && npm run pack
```
