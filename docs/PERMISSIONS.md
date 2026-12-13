# Permission Model & Approval Enforcement

`career-agent` enforces a strict three-tier permission model declared in `config/permissions.yaml` and implemented in `src/permissions.ts`.

## 1. Permission Modes

| Mode | Allowed Actions | External Account Mutations? |
| :--- | :--- | :--- |
| **`READ_ONLY`** *(Default)* | `local_read`, `remote_read_authorized`, `research_query`, `generate_report` | **Blocked** |
| **`PROPOSE`** | All `READ_ONLY` actions + `local_write`, `create_draft`, `prepare_git_branch`, `run_local_tests` | **Blocked** |
| **`EXECUTE_WITH_APPROVAL`** | All `PROPOSE` actions + single, exact, user-previewed external write action with a valid current-session `ApprovalTicket` | **Allowed only with exact ticket** |

## 2. Approval Ticket Guarantees

To prevent silent bypasses or stale/blanket approvals, `PermissionGate.evaluate()` enforces five invariants for every external write action (`github_push_approved`, `github_pr_approved`, `github_metadata_approved`, `linkedin_edit_approved`, `linkedin_publish_approved`, `linkedin_message_approved`):

1. **Active Mode Check:** Mode must explicitly be `EXECUTE_WITH_APPROVAL`.
2. **Non-Empty Preview Required:** Both `target` and `previewContent` must be supplied before approval.
3. **Current Session Binding:** `approval.sessionId` must match the active `PermissionGate` session ID.
4. **Exact Action, Target, and SHA-256 Preview Hash Match:** Modifying even a single character of the proposed edit, push command, or message invalidates the ticket.
5. **Single-Use Consumption:** Once consumed, the same ticket cannot be replayed for a second execution (`allow_blanket_approval: false` is enforced at schema validation time by `zod`).

## 3. Antigravity CLI Hook Enforcement

Inside `agy`, `.agents/hooks.json` registers `scripts/agy-safety-hook.mjs` on `PreToolUse` for `run_command`:
- Returns `{"decision": "deny", "reason": "..."}` for `git push --force`, `gh repo delete`, destructive remote resets, and browser cookie/credential extraction.
- Returns `{"decision": "force_ask", "reason": "..."}` for `git push`, `gh pr/issue/release`, `gh repo create/edit`, and `npm publish`.
