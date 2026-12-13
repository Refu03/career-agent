# Operational Workflows

## 1. LinkedIn Audit & Safe Drafting Workflow

### Audit (`READ_ONLY`)
1. Copy your observed public profile text into `templates/linkedin/profile-input.md` (or supply a user-exported file).
2. Run:
   ```powershell
   node dist/cli.js linkedin audit --input templates/linkedin/profile-input.md
   ```
3. Review the saved report in `workspace/audits/linkedin-audit-YYYY-MM-DD.md`. Missing sections are flagged as `UNKNOWN` rather than assumed.

### Side-by-Side Optimization & Content Drafting (`PROPOSE`)
1. Run:
   ```powershell
   node dist/cli.js --mode PROPOSE linkedin draft --field headline --original "Your current headline"
   node dist/cli.js --mode PROPOSE linkedin draft --field post --topic "Put-Call Parity Validation in Python"
   ```
2. Review original vs. proposed text in `workspace/drafts/`.
3. **Applying Online:** Require explicit current-session approval for the exact field and exact text (`EXECUTE_WITH_APPROVAL`), or copy-paste manually into LinkedIn. If automation encounters CAPTCHA, MFA, or platform restrictions, stop immediately and use manual copy-paste.

## 2. GitHub Repository & Profile Workflow

### Local Audit (`READ_ONLY`)
```powershell
node dist/cli.js github audit --path .
```
Checks git status, branch, uncommitted changes, stack manifests, `.gitignore`, `.env` safety, `README.md`, and `tests/`.

### Public Profile Read-Only Audit (`READ_ONLY`)
```powershell
node dist/cli.js github profile --user <github-username>
```
Uses read-only GitHub REST API (with optional `$env:GITHUB_TOKEN` for higher rate limits). Never mutates profile metadata.

### Branch-Based Local Change & Approval Preview (`PROPOSE` -> `EXECUTE_WITH_APPROVAL`)
1. Confirm branch and working tree (`git status`). Never overwrite uncommitted work.
2. Create a feature branch (`git checkout -b docs/update-readme`).
3. Generate or edit locally in `PROPOSE` mode:
   ```powershell
   node dist/cli.js --mode PROPOSE github readme --path . --preview-push
   ```
4. Run full checks (`.\scripts\validate-project.ps1` and `.\scripts\run-tests.ps1`).
5. Review full diff (`git diff` and `node dist/cli.js review --path .`).
6. Inspect exact proposed remote command (`git push -u origin <branch>` / `gh pr create`) and wait for explicit approval before executing remotely.

## 3. Quantitative Finance Development Workflow (`PROPOSE`)

1. Develop or extend modules in `python/quant_lab/` using `uv` (Python 3.11).
2. Validate formulas against closed-form identities (put-call parity, finite-difference Greeks, CRR-to-BSM convergence, known AR(1) synthetic recovery).
3. Run:
   ```powershell
   uv run --python 3.11 ruff check python tests/python
   uv run --python 3.11 pytest
   node dist/cli.js projects audit
   ```

## 4. Identity Provenance Maintenance

Edit `identity/*.md` directly whenever you want to add, confirm, or remove facts. Never promote `SUGGESTED` or `UNKNOWN` entries to `VERIFIED` without direct confirmation or primary evidence.
