---
name: reboot-report
description: >-
  Use this skill when the user wants a factual reboot analysis for one Nonce
  mining farm over a specific time range, delivered as a shareable HTML report
  or slide deck with findings, outcomes, revenue impact, and recommendations.
  Typical requests mention a farm reboot report, reboot review, restart
  effectiveness, or reboot-related losses. Uses connected Nonce MCP tools for
  read-only data access. Do not use it to perform reboots, answer generic
  mining-hardware questions, or analyze only a user-provided dataset that does
  not require Nonce.
---

# Reboot Report

Produce a read-only, externally shareable HTML report for one farm and one time
window. Reconstruct facts first, then evaluate outcomes and revenue, and end
with practical recommendations.

## Data Access Boundary

- This skill owns the reboot-analysis and report workflow. It relies on
  authenticated Nonce MCP tools (`https://mcp.nonce.app/mcp`) and their live
  schemas.
- If Nonce MCP tools are unavailable in the current session, tell the user to
  connect Nonce MCP (`https://mcp.nonce.app/mcp`) and sign in with their Nonce
  account. Do not fall back to direct REST calls.
- This workflow is strictly read-only. Never call any `Create*TaskBatch` or
  configuration write tool.

## Inputs

Confirm only the missing items before querying:

1. One farm.
2. Inclusive start and exclusive end of the analysis window.
3. Reporting timezone.

Use the user's existing wording when these are already clear. Do not ask them
to provide workspace IDs, farm IDs, or write code; discover IDs through Nonce
MCP tools.

## Workflow

1. Confirm authenticated Nonce MCP tools are available in the current session
   (complete the client's normal Nonce authorization flow if prompted).
2. Read `references/analysis.md`.
3. Inspect the live Nonce MCP tool schemas for the report operations:
   - Required: `ListWorkspaces`, `ListFarms`, `ListFarmRebootEvents`,
     `SearchTaskBatches`, and `ListTaskBatchTasks` (plus `GetTaskBatch` when
     batch-level summary counts or parameters are needed).
   - Optional: `ListMiners`, `QueryFarmMinerMetrics`, `QueryFarmMetrics`,
     `QueryMinerMetrics`, `QueryBitcoinMetrics`, `GetBitcoinMetrics`, and
     `ListMinerRebootEvents` (for single-miner spot checks).
4. Query every page for the requested farm and time window. Keep `page_size` at
   or below 1000; if any call hits the 4 MB response limit, lower `page_size`
   and paginate with `page`. Filter `SearchTaskBatches` to
   `miner.system.reboot` and fetch per-miner tasks via `ListTaskBatchTasks`.
   Keep detected reboot events, platform-issued reboot tasks, and their matched
   pairs as three distinct datasets.
5. Analyze the datasets with the definitions and calculation rules in
   `references/analysis.md`. Match tasks to detected events one-to-one by miner
   and nearby time; state the tolerance used and leave uncertain pairs
   unmatched.
6. Use `assets/template.html` as the base for a new output HTML file (when
   writing locally, save outside any installed skill directory). Treat all
   farm-specific values in the template as examples and replace them with
   report data. Change only user-visible data and wording: preserve the
   existing HTML/CSS comments, `style` block, classes, component markup, slide
   order, responsive rules, and print rules. Do not reformat or redesign the
   template. When data is unavailable, write "数据不足" or "待确认" in the
   existing component instead of inventing data or removing the section.
7. Validate the completed report:
   - **When a local Node.js runtime and skill directory are available** (for
     example in Claude Code, VS Code, Cursor, or Codex), resolve the directory
     containing this `SKILL.md` as `REBOOT_REPORT_SKILL_HOME` on macOS/Linux or
     `$RebootReportSkillHome` on Windows and run:

     macOS/Linux:

     ```bash
     node "$REBOOT_REPORT_SKILL_HOME/scripts/validate-report.mjs" "/path/to/report.html"
     ```

     PowerShell:

     ```powershell
     node (Join-Path $RebootReportSkillHome "scripts/validate-report.mjs") "C:\path\report.html"
     ```

   - **When no local Node.js execution environment or filesystem path is
     available** (for example in `claude.ai` web or sandboxed MCP-only hosts),
     perform the same checks inline against your generated HTML before
     returning it:
     - Confirm the output is not identical to `assets/template.html` and no
       example farm name, dates, or sample figures remain.
     - Confirm at least 18 HTML comments (`<!-- ... -->`) and 13 CSS comments
       (`/* ... */`) from the template are preserved.
     - Confirm at least 17 `<section class="slide"...>` slides remain in order
       with the original `style` block, responsive rules, and print rules
       intact.
     - Confirm `<html lang="...">`, `<meta name="viewport" ...>`, and a
       non-empty `<title>` are present.

8. Inspect every slide before returning the file (when a desktop preview is
   available, check text fit, chart labels, page order, and print preview).

## Report Contract

- Default to Chinese unless the user requests another language.
- Keep the sequence: cover, 3-4 core findings, definitions and facts, outcomes,
  revenue, recommendations, and pending confirmations.
- Aggregate externally shared results. Do not include workspace IDs, farm IDs,
  miner IDs, serial numbers, IP addresses, task IDs, or account details unless
  the user explicitly asks for them.
- Label inferred power events as suspected until corroborated by site records.
- Show assumptions, sample sizes, unmatched counts, missing data, timezone, and
  the exact analysis window.
- Use `QueryBitcoinMetrics` as the primary hashprice source (use
  `GetBitcoinMetrics` only as a clearly labeled current-snapshot fallback when
  window history is unavailable). Label estimates with "约" and never present a
  window total as a daily value.
- Use plain operator language. Avoid blame, unexplained internal field names,
  and long implementation instructions.
- When evidence is insufficient, add the item to "待确认"; do not turn it into
  a conclusion.

## Safety

This workflow is read-only. If the user also asks to restart miners, finish or
pause the report work and handle that request separately through Nonce MCP
(following `nonce-ops` safety rules). Destructive-action preview and explicit
confirmation remain mandatory.
