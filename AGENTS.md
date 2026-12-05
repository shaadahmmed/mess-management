# Mess management engineering guide

## Engineering constraints

- Use the workspace toolchain and existing scripts. Read [Development](docs/development.md) for local setup and tooling.
- Route UI operations through the application API. Keep session checks, database access, and credentials on the server. Read [Architecture](docs/architecture.md) before changing these boundaries or financial behavior.
- Use domain terms in code and tests. Follow surrounding TypeScript conventions, reuse existing logic within its owning boundary, and validate external input where it enters the API.

## Agent workflow

1. For ticket work, follow [Contributing](CONTRIBUTING.md) from selection through handoff. For direct requests, use the requested scope.
2. Implement the smallest complete path that meets the acceptance criteria. Preserve behavior outside the change.
3. Before handoff, verify the changed behavior through its normal entry point and run the applicable [checks](docs/testing.md). Report results and anything still unverified.

Read [Deployment](docs/deployment.md) for hosted configuration, secrets, release verification, or operator account procedures.

## Agent skills

For UI, authentication, database, or Worker changes, use the matching [implementation skills](docs/agents/skills.md).

### Issue tracker

Issues and specs live in GitHub Issues for `shaadahmmed/mess-management`. Read `docs/agents/issue-tracker.md` when fetching, publishing, or updating a ticket.

### Triage labels

Triage uses the default five state labels. Read `docs/agents/triage-labels.md` when triaging an issue.

### Domain docs

This repo uses a single-context layout. Read `docs/agents/domain.md` before exploring domain behavior or making architectural decisions.
