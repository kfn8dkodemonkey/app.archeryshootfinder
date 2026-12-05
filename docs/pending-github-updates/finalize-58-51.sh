#!/usr/bin/env bash
set -euo pipefail

if [[ "${1:-}" != "--apply-verified-dispositions" || $# -ne 1 ]]; then
  printf 'Usage: bash docs/pending-github-updates/finalize-58-51.sh --apply-verified-dispositions\n' >&2
  exit 2
fi

readonly REPOSITORY='Kaffeianted-Kodemonkey/app.archeryshootfinder'
readonly OWNER='kfn8dkodemonkey'
readonly PROJECT_NUMBER=4
readonly SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SNAPSHOT="${SCRIPT_DIR}/github-issues-58-51.snapshot.json"
readonly COMPLETION_COMMENT="${SCRIPT_DIR}/issue-58-completion.md"
readonly ISSUE_51_UPDATE="${SCRIPT_DIR}/issue-51-current-records-blocker.md"

for command in gh python3; do
  command -v "$command" >/dev/null || { printf 'Required command not found: %s\n' "$command" >&2; exit 1; }
done
for file in "$SNAPSHOT" "$COMPLETION_COMMENT" "$ISSUE_51_UPDATE"; do
  [[ -s "$file" ]] || { printf 'Required reconciliation file missing or empty: %s\n' "$file" >&2; exit 1; }
done

if ! account="$(gh api user --jq .login 2>&1)"; then
  printf 'GitHub identity request failed; no changes made.\n%s\n' "$account" >&2
  exit 1
fi
[[ "$account" == "$OWNER" ]] || { printf 'Authenticated account mismatch; no changes made.\n' >&2; exit 1; }

readonly TEMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/asfinder-58-51-finalize.XXXXXX")"
trap 'rm -rf -- "$TEMP_DIR"' EXIT

for issue in 58 51; do
  if ! current="$(gh issue view "$issue" --repo "$REPOSITORY" --json number,title,state,body,url,comments 2>&1)"; then
    printf 'Could not read #%s; stopping before writes.\n%s\n' "$issue" "$current" >&2
    exit 1
  fi
  printf '%s' "$current" > "${TEMP_DIR}/issue-${issue}.json"
done

python3 - "$SNAPSHOT" "$TEMP_DIR/issue-58.json" "$TEMP_DIR/issue-51.json" "$COMPLETION_COMMENT" "$ISSUE_51_UPDATE" <<'PY'
import json
from pathlib import Path
import re
import sys

snapshot = json.loads(Path(sys.argv[1]).read_text())
current58 = json.loads(Path(sys.argv[2]).read_text())
current51 = json.loads(Path(sys.argv[3]).read_text())
completion = Path(sys.argv[4]).read_text()
blocker = Path(sys.argv[5]).read_text()
for number, current in ((58, current58), (51, current51)):
    prior = snapshot["issues"][str(number)]
    if current.get("number") != number or current.get("body") != prior.get("body"):
        raise SystemExit(f"#{number} acceptance body changed since snapshot; stopped before writes")
if current58.get("state") not in ("OPEN", "CLOSED"):
    raise SystemExit("Unexpected #58 state; stopped before writes")
if current51.get("state") != "OPEN":
    raise SystemExit("#51 is not open; stopped before writes rather than changing its status")
if "Verify both rulebook shapes" not in current58["body"] or "unresolved references" not in current58["body"]:
    raise SystemExit("#58 does not match the V2 criteria reviewed; stopped before writes")
for marker, body in (
    ("asfinder-completion: issue-58-v2-complete-v1", completion),
    ("asfinder-pending-update: issue-51-current-records-blocker-v1", blocker),
):
    if marker not in body:
        raise SystemExit(f"Missing expected local marker: {marker}")
print("Live issue bodies match the saved snapshot; #58/#51 dispositions are safe to reconcile.")
PY

readonly PROJECT_QUERY='query($login:String!, $number:Int!) {
  user(login:$login) {
    projectV2(number:$number) {
      id
      fields(first:100) { nodes { __typename ... on ProjectV2SingleSelectField { id name options { id name } } } }
      items(first:100) {
        nodes {
          id
          content { __typename ... on Issue { number url repository { nameWithOwner } } }
          fieldValues(first:100) {
            nodes { __typename ... on ProjectV2ItemFieldSingleSelectValue { name field { ... on ProjectV2SingleSelectField { name } } } }
          }
        }
        pageInfo { hasNextPage }
      }
    }
  }
}'
if ! project_json="$(gh api graphql -f query="$PROJECT_QUERY" -F login="$OWNER" -F number="$PROJECT_NUMBER" 2>&1)"; then
  printf 'Could not read personal Project #%s; no issue writes performed.\n%s\n' "$PROJECT_NUMBER" "$project_json" >&2
  exit 1
fi

if ! project_values="$(python3 -c '
import json, sys
d = json.loads(sys.argv[1])
project = d.get("data", {}).get("user", {}).get("projectV2")
if not project:
    raise SystemExit("Personal Project #4 was not found")
if project["items"]["pageInfo"]["hasNextPage"]:
    raise SystemExit("Project #4 has more than 100 items; refusing incomplete membership lookup")
status_field = next((f for f in project["fields"]["nodes"] if f.get("name", "").casefold() == "status"), None)
if not status_field:
    raise SystemExit("Project #4 has no existing Status field")
done = next((o for o in status_field.get("options", []) if o["name"].casefold() == "done"), None)
if not done:
    raise SystemExit("Project #4 has no existing Done option")
matches = []
for item in project["items"]["nodes"]:
    content = item.get("content") or {}
    if content.get("__typename") == "Issue" and content.get("number") == 58 and (content.get("repository") or {}).get("nameWithOwner", "").casefold() == "kaffeianted-kodemonkey/app.archeryshootfinder":
        value = next((v for v in item["fieldValues"]["nodes"] if v.get("field", {}).get("name", "").casefold() == "status"), None)
        matches.append((item["id"], value["name"] if value else ""))
if len(matches) != 1:
    raise SystemExit(f"Expected #58 to already be in Project #4 exactly once; found {len(matches)}")
print("\t".join([project["id"], status_field["id"], done["id"], matches[0][0], matches[0][1]]))
' "$project_json" 2>&1)"; then
  printf 'Project #4 preflight failed; no issue writes performed.\n%s\n' "$project_values" >&2
  exit 1
fi
IFS=$'\t' read -r project_id status_field_id done_option_id item_id current_status <<< "$project_values"
printf 'Current status of #58 in Project #4: %s\n' "${current_status:-<unset>}"

if ! completion_present="$(python3 -c '
import json, pathlib, re, sys
d=json.loads(sys.argv[1]); body=pathlib.Path(sys.argv[2]).read_text(); marker="asfinder-completion: issue-58-v2-complete-v1"
def normalize(text):
    text=re.sub(r"(?m)^<!-- asfinder-completion: [^>]+ -->\s*", "", text)
    return " ".join(text.casefold().split())
target=normalize(body)
anchors=["ASFinder-Dev", "V2 fixture GraphQL", "mark its existing Project #4 item Done"]
for c in d.get("comments", []):
    existing=c.get("body", "")
    normalized=normalize(existing)
    if marker in existing or normalized == target or all(a.casefold() in normalized for a in anchors):
        print("yes"); break
else:
    print("no")
' "$(cat "${TEMP_DIR}/issue-58.json")" "$COMPLETION_COMMENT" 2>&1)"; then
  printf 'Could not inspect #58 comments; stopping.\n' >&2
  exit 1
fi

current58_state="$(python3 -c 'import json,sys; print(json.loads(sys.argv[1])["state"])' "$(cat "${TEMP_DIR}/issue-58.json")")"
if [[ "$current58_state" == 'CLOSED' && "$completion_present" != 'yes' ]]; then
  printf '#58 is already closed without the completion marker; stopping for review.\n' >&2
  exit 1
fi

if [[ "$completion_present" != 'yes' ]]; then
  if ! output="$(gh issue comment 58 --repo "$REPOSITORY" --body-file "$COMPLETION_COMMENT" 2>&1)"; then
    printf 'Completion comment request failed; stop and check comments before any retry.\n%s\n' "$output" >&2
    exit 1
  fi
  url="$(printf '%s\n' "$output" | grep -Eo 'https://github\.com/[^[:space:]]+/issues/58#issuecomment-[0-9]+' | tail -n 1 || true)"
  [[ -n "$url" ]] || { printf 'Comment may have succeeded but URL was absent; inspect before retrying.\n%s\n' "$output" >&2; exit 1; }
  printf 'Completion comment posted: %s\n' "$url"
else
  printf '#58 completion marker already present; skipping comment.\n'
fi

if [[ "$current58_state" == 'OPEN' ]]; then
  if ! close_result="$(gh api --method PATCH "repos/${REPOSITORY}/issues/58" -f state=closed -f state_reason=completed 2>&1)"; then
    printf '#58 close request failed; inspect issue state before retrying.\n%s\n' "$close_result" >&2
    exit 1
  fi
  printf '#58 closed as completed.\n'
else
  printf '#58 is already closed; close request skipped.\n'
fi

if [[ "$current_status" != 'Done' ]]; then
  readonly PROJECT_MUTATION='mutation($project:ID!, $item:ID!, $field:ID!, $option:String!) {
    updateProjectV2ItemFieldValue(input:{projectId:$project, itemId:$item, fieldId:$field, value:{singleSelectOptionId:$option}}) { projectV2Item { id } }
  }'
  if ! update_result="$(gh api graphql -f query="$PROJECT_MUTATION" -F project="$project_id" -F item="$item_id" -F field="$status_field_id" -f option="$done_option_id" 2>&1)"; then
    printf '#58 is closed but Project #4 update failed; inspect status before retrying.\n%s\n' "$update_result" >&2
    exit 1
  fi
  python3 -c 'import json,sys; d=json.loads(sys.argv[1]); assert d.get("data",{}).get("updateProjectV2ItemFieldValue",{}).get("projectV2Item",{}).get("id")' "$update_result" || {
    printf 'Project mutation returned no updated item; inspect Project #4 before retrying.\n' >&2
    exit 1
  }
  printf '#58 existing Project #4 item marked Done.\n'
else
  printf '#58 existing Project #4 item is already Done.\n'
fi

if ! blocker_present="$(python3 -c '
import json, pathlib, re, sys
d=json.loads(pathlib.Path(sys.argv[1]).read_text()); body=pathlib.Path(sys.argv[2]).read_text(); marker="asfinder-pending-update: issue-51-current-records-blocker-v1"
def normalize(text):
    text=re.sub(r"(?m)^<!-- asfinder-pending-update: [^>]+ -->\s*", "", text)
    return " ".join(text.casefold().split())
target=normalize(body)
anchors=["representative current MongoDB records", "zero claimed Venues", "malformed-record runtime test"]
for c in d.get("comments", []):
    existing=c.get("body", "")
    normalized=normalize(existing)
    if marker in existing or normalized == target or all(a.casefold() in normalized for a in anchors):
        print("yes"); break
else:
    print("no")
' "${TEMP_DIR}/issue-51.json" "$ISSUE_51_UPDATE" 2>&1)"; then
  printf 'Could not inspect #51 comments; stopping.\n' >&2
  exit 1
fi
if [[ "$blocker_present" != 'yes' ]]; then
  if ! output="$(gh issue comment 51 --repo "$REPOSITORY" --body-file "$ISSUE_51_UPDATE" 2>&1)"; then
    printf 'Posting #51 remaining-criteria update failed; check comments before retrying.\n%s\n' "$output" >&2
    exit 1
  fi
  url="$(printf '%s\n' "$output" | grep -Eo 'https://github\.com/[^[:space:]]+/issues/51#issuecomment-[0-9]+' | tail -n 1 || true)"
  [[ -n "$url" ]] || { printf '#51 update may have succeeded but URL was absent; inspect before retrying.\n%s\n' "$output" >&2; exit 1; }
  printf '#51 remains OPEN; blocker comment posted: %s\n' "$url"
else
  printf '#51 blocker marker already present; issue remains OPEN.\n'
fi
