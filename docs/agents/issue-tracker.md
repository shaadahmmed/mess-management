# Issue tracker

Issues and specs live in GitHub Issues for `shaadahmmed/mess-management`. Use `gh` for tracker operations. Before your first write in a session, check the target with `gh repo view --json nameWithOwner`. If `gh` resolves to another repository, use `--repo shaadahmmed/mess-management` or an explicit REST endpoint for this repository.

## Issues

- Publish a spec or ticket with `gh issue create --title "..." --body-file <path>`.
- Fetch a ticket with `gh issue view <number> --json number,title,body,labels,comments`.
- List tickets with `gh issue list --state open --json number,title,body,labels,comments`. Add `--label` to filter by label and choose `--state` for the statuses you need.
- Link a child issue with `gh issue create --parent <parent> ...` or `gh issue edit <parent> --add-sub-issue <child>`.
- Add a dependency with `gh issue create --blocked-by <blocker> ...` or `gh issue edit <child> --add-blocked-by <blocker>`. A ticket is unblocked once every blocking issue is closed. Count open blockers with `gh api repos/shaadahmmed/mess-management/issues/<number> --jq .issue_dependencies_summary.blocked_by`.
- Use `gh issue edit <number> --add-label "..."` or `--remove-label "..."` to update labels. Read [Triage labels](triage-labels.md) for the state labels.
- Comment with `gh issue comment <number> --body-file <path>`. When closing an issue, post the explanation first and then run `gh issue close <number>`. This also records the explanation if the issue was already closed.

`--parent`, `--add-sub-issue`, `--blocked-by`, and `--add-blocked-by` require `gh` 2.94 or later. With older versions, use these GitHub REST endpoints:

- Link a child with `gh api --method POST repos/shaadahmmed/mess-management/issues/<parent>/sub_issues -F sub_issue_id=<child-id>`.
- Add a blocker with `gh api --method POST repos/shaadahmmed/mess-management/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-id>`.
- Look up each numeric database ID with `gh api repos/shaadahmmed/mess-management/issues/<number> --jq .id`.

If the native relationship is unavailable, put `Part of #<parent>` or `Blocked by: #<number>, #<number>` at the top of the child issue body.

## Pull requests

**PRs as a request surface: no.**

If this setting is enabled, triage uses the same labels and states for external pull requests.

- Resolve a bare number with `gh pr view <number>` first, then `gh issue view <number>` if it is an issue.
- Read the PR with `gh pr view <number>`, then read its comments with `gh pr view <number> --comments` and its changes with `gh pr diff <number>`.
- List external PRs with `gh api --paginate 'repos/shaadahmmed/mess-management/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`.
- Use `gh pr comment`, `gh pr edit --add-label` or `--remove-label`, and `gh pr close` to update a PR.

## Wayfinding

- Store the map in one issue labeled `wayfinder:map` with Notes, Decisions-so-far, and Fog sections.
- Link each ticket as a sub-issue. Use `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling`, or `wayfinder:task` to record its type. If sub-issues are unavailable, list the tickets in a task list in the map and add `Part of #<map>` to each child.
- Pick the first open, unassigned child with no open blockers in map order. List candidates with `gh api --paginate repos/shaadahmmed/mess-management/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`. If using a task list, read each child's `Blocked by` line and check the blockers' status.
- Claim a ticket with `gh issue edit <number> --add-assignee @me` as the session's first write.
- Resolve a ticket by posting the answer, closing the issue, and adding a summary and link to the map's Decisions-so-far section.
