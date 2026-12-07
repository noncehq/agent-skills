# Nonce Agent Skills

Operational workflow skills for [Nonce](https://nonce.app), designed for use
with [Nonce MCP](https://docs.nonce.app/api-guide/mcp) (`https://mcp.nonce.app/mcp`).

> **Automatic delivery via Skills over MCP:** Clients that support the
> `io.modelcontextprotocol/skills` extension (such as Claude web, Claude Code
> `v2.1.331+`, and VS Code `v1.147+`) automatically receive these skills when
> connected to `https://mcp.nonce.app/mcp`. You only need to install from this
> repository if your client does not yet support Skills over MCP (for example
> Cursor, Claude Desktop, or Codex).

## Included Skills

| Skill | Purpose |
| --- | --- |
| `nonce-ops` | Operational query routing, alert triage, reboot source disambiguation, pagination and 4 MB response-limit handling, and mandatory confirmation for write or `Create*TaskBatch` operations. |
| `reboot-report` | Read-only farm reboot analysis and externally shareable HTML slide-deck report workflow. |

Both skills rely on an authenticated **Nonce MCP** connection
(`https://mcp.nonce.app/mcp`) for all data access and authorization. The
legacy standalone `nonce` local-client skill has been removed.

## Installation (for clients without Skills over MCP)

1. Connect your AI client to Nonce MCP (`https://mcp.nonce.app/mcp`) and sign
   in with your Nonce account.
2. Install the skills via [skills.sh](https://www.skills.sh/docs/cli):

```bash
npx skills add noncehq/agent-skills --skill nonce-ops --skill reboot-report
```

See [`INSTALL.md`](INSTALL.md) for the agent-readable installation, update, and
verification workflow.

## Repository Structure

```text
skills/
├── nonce-ops/        # MCP-native operational workflow & safety guidance
│   ├── SKILL.md
│   ├── agents/
│   └── assets/
└── reboot-report/    # Read-only reboot analysis & HTML report workflow
    ├── SKILL.md
    ├── agents/
    ├── assets/
    └── references/
```

`skills/` is synced automatically from `noncehq/mcp` on production releases so
the skills published via Skills over MCP and `npx skills add` stay identical.
