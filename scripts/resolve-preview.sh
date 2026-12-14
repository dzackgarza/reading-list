set -euo pipefail
[[ "$PR_NUMBER" =~ ^[1-9][0-9]*$ && "$EXPECTED_HEAD" =~ ^[0-9a-f]{40}$ ]]
resolved=$(gh api "repos/$GITHUB_REPOSITORY/pulls/$PR_NUMBER" | jq -ce \
  --arg repo "$GITHUB_REPOSITORY" --arg head "$EXPECTED_HEAD" '
  select(.head.repo.full_name == $repo and .head.sha == $head) |
  if .state == "closed" then
    {action: "remove", merge_sha: ""}
  elif .state == "open" and .mergeable == true then
    .merge_commit_sha | select(type == "string" and test("^[0-9a-f]{40}$")) |
    {action: "deploy", merge_sha: .}
  else empty end')
action=$(jq -r .action <<< "$resolved")
merge_sha=$(jq -r .merge_sha <<< "$resolved")
if [[ -n "${EXPECTED_ACTION:-}" ]]; then
  [[ "$action" == "$EXPECTED_ACTION" && "$merge_sha" == "${EXPECTED_SNAPSHOT:-}" ]]
fi
printf 'action=%s\nmerge_sha=%s\n' "$action" "$merge_sha" >> "$GITHUB_OUTPUT"
