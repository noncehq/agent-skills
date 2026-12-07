# Safety

Nonce MCP write tools can affect physical ASIC miners, on-site agents, farm
layout configuration, and webhook integrations.

## Device and Agent Task Batches (`Create*TaskBatch`)

Treat **every** `Create*TaskBatch` tool as high-impact, including diagnostics
and log collection:

- Miner operations: `CreateRebootTaskBatch`, `CreateFirmwareUpdateTaskBatch`,
  `CreateLightUpdateTaskBatch`, `CreateLogGetTaskBatch`,
  `CreateMiningModeUpdateTaskBatch`, `CreateNetworkUpdateTaskBatch`,
  `CreatePoolLockTaskBatch`, `CreateRecordDeleteTaskBatch`,
  `CreateTagsUpdateTaskBatch`.
- Agent operations: `CreateAgentIpDiagnosisTaskBatch`,
  `CreateAgentPauseTaskBatch`, `CreateAgentResumeTaskBatch`,
  `CreateAgentScanTaskBatch`, `CreateAgentSelfUpdateTaskBatch`.

Mandatory sequence before any `Create*TaskBatch` call:

1. Resolve the exact `workspace_id`, `farm_id`, and target miner or agent IDs
   using read-only tools (`ListWorkspaces`, `ListFarms`, `SearchMiners`,
   `ListMiners`, `ListAgents`, `GetMiner`, `GetAgent`).
2. Present a concise execution preview containing:
   - Target workspace and farm (by name and ID when helpful)
   - Exact target count and identifying sample/list
   - Tool name and key parameters (such as firmware version, mining mode, pool
     lock settings, or tags)
   - Expected physical or operational effect (for example, temporary hashrate
     drop during reboot or firmware flash)
3. Wait for explicit user confirmation of that exact plan.
4. Execute only the confirmed tool with the confirmed targets and parameters.
5. Follow progress with `GetTaskBatch` and `ListTaskBatchTasks` as needed.

## Farm Configuration and Webhook Writes

These tools modify farm configuration or webhook delivery rather than physical
devices, and still require explicit confirmation before execution:

- Rack groups and layout: `CreateRackGroupTemplate`,
  `UpdateRackGroupTemplate`, `DeleteRackGroupTemplate`, `UpdateRackGroups`,
  `UpdateFarmLayout`.
- Webhooks: `CreateWebhookEndpoint`, `UpdateWebhookEndpoint`,
  `DeleteWebhookEndpoint`.

Before calling any of them, inspect current state (`GetFarmLayout`,
`ListRackGroups`, `ListRackGroupTemplates`, `ListWebhookEndpoints`), summarize
the exact additions/updates/deletions, and get explicit user confirmation.

## General Guardrails

- Never reuse an earlier confirmation for a different target set, tool,
  parameter set, or farm.
- Never invent IDs; always pass IDs returned by Nonce MCP tools in the current
  session.
- Never bypass Nonce MCP with direct REST calls or ask users to paste raw
  tokens or secrets into chat.
- When an operation fails with a permission or scope error, report the role or
  farm-access limitation accurately without attempting to work around it.
