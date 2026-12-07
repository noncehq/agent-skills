# Install and Update Nonce Agent Skills

Use this workflow when installing or updating Nonce Agent Skills in a client
that does not automatically discover skills from Nonce MCP (`Skills over MCP`).
All skills require an authenticated Nonce MCP connection
(`https://mcp.nonce.app/mcp`).

## 1. Inspect the current agent

1. Confirm whether the current session already exposes authenticated Nonce MCP
   tools from `https://mcp.nonce.app/mcp`, such as `ListWorkspaces`.
2. Do not infer MCP availability from documentation or configuration alone. The
   tool must be callable in the current session.
3. If Nonce MCP is not connected yet, guide the user to connect
   `https://mcp.nonce.app/mcp` and sign in with their Nonce account first.
4. If the client already auto-discovers `nonce-ops` and `reboot-report` over
   MCP (`io.modelcontextprotocol/skills`), stop here—no local installation is
   needed.

## 2. Install the skills

Install both workflow skills via [skills.sh](https://www.skills.sh/docs/cli):

```bash
npx skills add noncehq/agent-skills --skill nonce-ops --skill reboot-report -y
```

Or install only the skill you need (`--skill nonce-ops` or
`--skill reboot-report`). Add `--agent <target>` and `--global` when
appropriate for the user's environment; install at project scope by default.

## 3. Verify the installation

1. Confirm that the requested `SKILL.md` files exist in the installed skill
   directory (for example `.agents/skills/nonce-ops/SKILL.md` and
   `.agents/skills/reboot-report/SKILL.md`).
2. If the agent does not discover newly installed skills immediately, start a
   new task or session in the same project.
3. Run a read-only Nonce MCP call (`ListWorkspaces`) to verify authenticated
   access. Treat the setup as verified only after `ListWorkspaces` succeeds.

## 4. Update an existing installation

1. Inspect installed skills in both scopes:

   ```bash
   npx skills list --json
   npx skills list --global --json
   ```

2. Update the installed Nonce skills without changing target or scope:

   ```bash
   npx skills update nonce-ops reboot-report --project -y
   ```

   Replace `--project` with `--global` for global installations.
3. If the deprecated `nonce` skill is still installed from an earlier version,
   remove it (`npx skills remove nonce`) and rely on your connected Nonce MCP
   server plus `nonce-ops`.
4. Re-verify read-only MCP access with `ListWorkspaces`.

## Safety

- Do not call any `Create*TaskBatch` or configuration write MCP tool during
  installation, update, or verification.
- Never print access tokens, refresh tokens, authorization codes, or secrets.
- Never fall back to direct REST requests when Nonce MCP is unavailable.
