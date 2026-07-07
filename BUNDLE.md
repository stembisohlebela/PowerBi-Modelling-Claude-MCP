# Power BI MCP Bundle — Local Reports

This bundle works with **Power BI files on your computer** — not Power BI Service in the cloud. **No Azure sign-in** and no app registration.

Supported files:

| Format | What you get |
|--------|----------------|
| **`.pbip`** | Best — readable model (TMDL), report definition, pages |
| **`.pbit`** | Template — often includes `DataModelSchema` (tables/columns) |
| **`.pbix`** | Report pages + layout; table list usually **not** readable (compressed data model) |

---

## Installation

When installing, choose the **folder** where your reports live (e.g. `C:\Users\You\Documents\Power BI Reports`). Subfolders are scanned automatically.

---

## What you can do

- "List my local Power BI reports"
- "Show pages and tables for `Finance/Monthly.pbip`"
- "What's in the Sales folder?"

Example tools: `list_local_reports`, `get_local_report`, `list_local_model_tables`.

---

## Limitations (important)

1. **No live DAX / query data** from a closed `.pbix` — the data model is compressed. To expose tables to the assistant, save as **Power BI Project (`.pbip`)** or **template (`.pbit`)**.
2. **No refresh, workspaces, or cloud dashboards** — those require Power BI Service (different product).
3. **Running DAX with real numbers** still needs **Power BI Desktop** open on that file (local Analysis Services). This bundle reads **files**, not the Desktop engine.

---

## Tips

- In Power BI Desktop: **File → Save as** → **Power BI Project files (*.pbip)** for the richest metadata.
- Keep `.pbix` / `.pbip` files in the folder you configured at install time.

---

## Local testing

```powershell
$env:LOCAL_REPORTS_DIR = "C:\Path\To\Your\Reports"
npm start
```
