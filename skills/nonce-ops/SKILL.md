---
name: nonce-ops
description: >-
  Use this skill for Nonce Bitcoin mining farm operations, alert triage, reboot
  investigation, automation review, and guarded batch or configuration writes
  through Nonce MCP. Covers cross-tool routing, reboot source disambiguation,
  4 MB response-limit handling, hashrate unit conversion, and structured write
  confirmation. Do not use it to generate a standalone shareable HTML farm
  reboot report (use reboot-report instead) or to answer generic mining
  questions that do not require Nonce.
---

# Nonce Ops

Operational judgment and write-confirmation rules for managing Nonce mining
farms through authenticated Nonce MCP tools (`https://mcp.nonce.app/mcp`). Rely
on live MCP tool schemas and descriptions for individual parameters, defaults,
and output fields.

## Scope and Access

- If Nonce MCP tools are unavailable in the current session, ask the user to
  connect `https://mcp.nonce.app/mcp` and sign in with their Nonce account.
  Never fall back to direct REST calls or ask for raw tokens or secrets.
- For a single-farm reboot analysis delivered as a shareable HTML report or
  slide deck, switch to `reboot-report`.

## Cross-Tool Routing

- **Farm overview & filtered miners:** Start with `QueryFarmMinerMetrics` for a
  real-time farm snapshot; prefer `SearchMiners` over paging through
  `ListMiners` for filtered subsets, and use `ListRackGroups` for rack and
  subnet topology.
- **Alert triage:** Aggregate first with `QueryFarmMonitorEventMetrics` before
  listing matching rows with `SearchFarmMonitorEvents`; check live farm/miner
  metrics rather than frozen event snapshots to judge present health.
- **Reboot source disambiguation:** Keep **observed farm restarts**
  (`ListFarmRebootEvents`, `ListMinerRebootEvents`) separate from
  **Nonce-issued reboot tasks** (`SearchTaskBatches`, `ListMinerRebootTasks`,
  `GetTaskBatch`, `ListTaskBatchTasks`, `ListTaskBatchRecoveries`). Never assume
  a succeeded task caused a detected restart—or that a detected restart was
  triggered by Nonce—unless both datasets align by miner and timestamp.
- **Automation runs and impact:** Resolve the automation with `ListAutomations`,
  then use `QueryAutomationMetrics` for bucketed counts, recovered hashrate, and
  estimated 24h revenue, or `ListAutomationTasks` for succeeded tasks with
  linked reboot snapshots and recovery (use `SearchTaskBatches` filtered by
  `actor_type` when you need running or failed batch status).

## Response Limits and Units

- **4 MB response cap:** List/search schemas permit `page_size` up to 10,000,
  but Nonce MCP rejects any single response over 4 MB. Start with a
  conservative `page_size` (`<= 1000`), paginate with `page`, and lower
  `page_size` if a call exceeds the limit.
- **Hashrate presentation:** API hashrate fields are in **H/s**. Convert to
  TH/s (`1e12`) or PH/s (`1e15`) when presenting results; never report raw H/s
  values as TH/s.

## Write Confirmation Protocol

Apply this protocol to **all** write tools—every `Create*TaskBatch` call
(including read-like diagnostics such as `CreateLogGetTaskBatch` or
`CreateAgentScanTaskBatch`), plus all rack-group, template, layout, and webhook
create/update/delete tools:

1. **Resolve exact targets first** using read-only tools. Before farm
   configuration or webhook writes, inspect current state (`GetFarmLayout`,
   `ListRackGroups`, `ListRackGroupTemplates`, or `ListWebhookEndpoints`).
2. **Present an explicit preview and wait for confirmation:**
   - Target workspace and farm (name and ID when helpful)
   - Exact target count and identifying sample/list (or exact diff for
     configuration/webhook writes)
   - Tool name and key parameters
   - Expected physical or operational impact (for example, temporary hashrate
     drop during reboot or firmware flash)
3. **Execute strictly as confirmed.** Never reuse an earlier confirmation for a
   different target set, tool, parameter set, or farm. Track task-batch progress
   with `GetTaskBatch` and `ListTaskBatchTasks` as needed.
