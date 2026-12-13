---
name: github-profile-optimization
description: >-
  Audits a GitHub profile bio, profile README, pinned repositories, descriptions,
  and topics, and drafts a credible developer identity grounded in actual repository
  evidence. Use when evaluating or improving a GitHub profile.
---

# Skill 08 — GitHub Profile Optimization

## Purpose and Activation Conditions
Evaluate and strengthen the user's GitHub developer presence so hiring managers and technical reviewers immediately see credible engineering and quantitative work. Activate when the user requests a GitHub profile audit, bio/README draft, or runs `career-agent github profile`.

## Required Inputs
- GitHub username (`--user <username>` or `CAREER_AGENT_GITHUB_USER`) and/or local repository list.
- `identity/verified-facts.md` and `templates/github/profile-readme.md`.

## Step-by-Step Workflow
1. Operate in `READ_ONLY` to inspect public profile metadata (name, bio, public repos, descriptions, languages, topics) via `career-agent github profile --user <username>` or `gh api`.
2. Audit profile completeness and engineering signal:
   - Bio clarity and domain alignment
   - Presence and quality of `<username>/<username>` profile README
   - Pinned repository curation (prioritizing well-tested, documented quant/software repos)
   - Missing repository descriptions, topics, or licenses
3. Switch to `PROPOSE` to draft an updated bio, profile README, and repository metadata recommendations in `workspace/drafts/github-profile-YYYY-MM-DD.md`.
4. Show exact proposed remote changes and require `EXECUTE_WITH_APPROVAL` before modifying any live GitHub metadata or pushing a profile README.

## Tools and Dependencies
- `career-agent github profile --user <username>`
- GitHub CLI (`gh`) or GitHub REST API (read-only by default)
- `templates/github/profile-readme.md`

## Output Format
- Observed Profile Snapshot
- Prioritized Profile Findings (`HIGH` / `MEDIUM` / `LOW`)
- Proposed Bio, Pinned Repo Strategy, and Profile README Draft (`SUGGESTED`)
- Explicit Approval Gate for any remote update

## Safety and Approval Requirements
- Read-only inspection by default.
- Explicit approval required before updating GitHub bio, topics, descriptions, or pushing to `<username>/<username>`.
- Never claim repositories, contributions, or technologies not evidenced in actual code.

## Quality Checklist
- [ ] Every highlighted project backed by an actual repository.
- [ ] Descriptions and topics aligned to observed code stack.
- [ ] Zero unapproved remote mutations.

## Example Task
"Audit my public GitHub profile and draft a concise profile README highlighting my verified Python and quantitative finance repositories."

## Evaluation Criteria
- Grounding in real observed repository metadata.
- Actionable curation advice and strict remote-write safety compliance.
