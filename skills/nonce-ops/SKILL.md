---
name: nonce-ops
description: >-
  Use this skill for operational queries, alert triage, reboot investigation,
  performance metrics, inventory lookup, and guarded batch operations on Nonce
  Bitcoin mining farms through Nonce MCP. Covers ID discovery, monitor-event
  routing, reboot source disambiguation, pagination and 4 MB response-limit
  handling, hashrate unit conversion, and mandatory confirmation for write or
  Create*TaskBatch actions. Do not use it to generate a standalone shareable
  HTML farm reboot report (use reboot-report instead) or to answer generic
  mining questions that do not require Nonce.
---

# Nonce Ops

Operate and diagnose Nonce Bitcoin mining workspaces, farms, miners, agents,
monitor events, metrics, and task batches using connected Nonce MCP tools
(`https://mcp.nonce.app/mcp`).

## Data Access Boundary

- Use the authenticated Nonce MCP tools exposed in the current session and rely
  on their live schemas.
- If Nonce MCP tools are not available in the current session, tell the user to
  connect `https://mcp.nonce.app/mcp` and sign in with their Nonce account. Do
  not fall back to direct REST requests or invent credentials.
- If the user asks for a single-farm reboot analysis delivered as a shareable
  HTML report or slide deck, use the `reboot-report` skill instead.

## ID Discovery and Scope

- Discover missing IDs in order: `ListWorkspaces` -> `ListFarms` ->
  `ListMiners` / `SearchMiners` (or `ListAgents`, `ListRacks`,
  `ListAutomations`).
- Reuse returned `workspace_id`, `farm_id`, `miner_id`, `agent_id`, and
  `task_batch_id` values. Never invent or guess IDs.
- Prefer the narrowest tool and scope for the request (for example `GetFarm`,
  `GetMiner`, `GetAgent`, or `GetTaskBatch` when an ID is already known).

## Query Routing

### Farm Health, Inventory, and Metrics

- For a farm-wide real-time overview, call `QueryFarmMinerMetrics` first. It
  returns `total`, `classification` (`healthy`, `abnormal`, `sleep`, `stale`),
  `anomaly_breakdown`, `mining_modes`, and `miner_models`.
  - `classification` counts are independent and can overlap (for example, a
    sleeping miner with a fault appears in both `sleep` and `abnormal`). Do not
    sum them.
  - Compute online miners as `total - classification.stale`.
- For filtered subsets of miners (by status, anomaly, model, tag, rack, or IP),
  prefer `SearchMiners` over scanning every page of `ListMiners`.
- For historical performance series, use `QueryFarmMetrics` (farm),
  `QueryMinerMetrics` (single miner), `QueryFarmAccountMetrics` (mining
  accounts), and `QueryFarmHashrateComparisonMetrics` (hashrate comparisons).
- For Bitcoin network and hashprice context, use `GetBitcoinMetrics` (current
  snapshot) or `QueryBitcoinMetrics` (historical time series).

### Monitor Events and Alerts (Two-Step Pattern)

1. Start with `QueryFarmMonitorEventMetrics` for grouped counts and an
   overview. For current confirmed alerts, filter with `status=active` and
   `alert_entered=true`.
2. Follow up with `SearchFarmMonitorEvents` using the same selection filters to
   inspect matching events or affected objects (default window 24 hours, max 7
   days; omit time bounds with `status=active` to list all currently active
   events).
3. Request `detail=snapshot` (max 100 per page) only when the user needs the
   frozen rule and event snapshot. Use current farm/miner metrics
   (`QueryFarmMinerMetrics`, `QueryFarmMetrics`, `GetMiner`) when assessing
   present health.

### Reboot and Task Batch Routing

Route reboot questions by the exact fact the user needs, and **keep detected
reboots separate from Nonce-issued task batches**:

- **Observed farm-wide restarts:** `ListFarmRebootEvents` (default last 7 days,
  max 30 days; supports optional `miner_id`, `from_time`, and `to_time`).
- **Observed single-miner restarts:** `ListMinerRebootEvents` (default last 7
  days, max 30 days).
- **Nonce-issued reboot requests for one miner:** `ListMinerRebootTasks` (or
  `ListMinerTasks` for all task types on one miner).
- **Nonce-issued farm-wide task batches:** `SearchTaskBatches` (set
  `task_name` to `miner.system.reboot` for reboots, bound `created_at`, and
  filter `actor_type` to `automation` when asked specifically about
  automation-triggered runs) or `ListTaskBatches`.
- **Execution status and per-miner outcomes:** `GetTaskBatch` for batch
  parameters and aggregate counts, `ListTaskBatchTasks` (optionally filtered by
  `status`, such as `failed`) for per-miner results, errors, or log download
  URLs, and `ListTaskBatchRecoveries` for recovery records.

A reboot event records a detected restart on the farm; a task batch records a
Nonce request and its execution state. Never assume a succeeded task produced a
detected reboot—or that detected reboots were caused by Nonce—unless both
datasets align by miner and timestamp.

## Pagination, Response Limits, and Field Conventions

- Keep queries small: pass precise filters and time windows, start with a
  modest `page_size` (never above 1000), and fetch more pages only when needed.
- **4 MB response cap:** Nonce MCP rejects any single tool call whose upstream
  response exceeds 4 MB (roughly 2,500–3,500 miners) and returns an error
  asking for a smaller `page_size`. Reduce `page_size` and paginate with `page`
  instead of retrying the same call.
- **Hashrate units:** Miner `hashrate`, `expected_hashrate`, and reboot event
  `before.hashrate` / `before.avg_hashrate` / `after.hashrate` /
  `after.avg_hashrate` are returned in **H/s**. Convert to TH/s (`1e12`) or
  PH/s (`1e15`) only when presenting results; never report raw H/s values as
  TH/s.
- **Labels and layout coordinates:** Operational labels live in `tags`. Rack
  slot coordinates use `rack_row` and `rack_column` rather than the deprecated
  `position` field.

## Write Safety and Permissions

Read `references/safety.md` before calling any write or device-affecting tool.

- Treat every `Create*TaskBatch` tool as affecting physical ASIC miners,
  agents, or operational inventory—even read-like ones such as
  `CreateLogGetTaskBatch`, `CreateAgentScanTaskBatch`, or
  `CreateAgentIpDiagnosisTaskBatch`.
- Before calling any `Create*TaskBatch` tool, resolve the exact target set with
  read-only tools, state the workspace, farm, target count/IDs, parameters, and
  expected effect, and obtain explicit user confirmation.
- Before calling farm configuration or webhook write tools
  (`CreateRackGroupTemplate`, `UpdateRackGroupTemplate`,
  `DeleteRackGroupTemplate`, `UpdateRackGroups`, `UpdateFarmLayout`,
  `CreateWebhookEndpoint`, `UpdateWebhookEndpoint`, `DeleteWebhookEndpoint`),
  list the planned changes and obtain explicit user confirmation.
- On permission errors, report the account's role or farm-scope boundary
  directly. Do not broaden the query or try alternate tools to bypass limits.

## References

- `references/safety.md`: mandatory confirmation rules for `Create*TaskBatch`
  and farm configuration write operations.
