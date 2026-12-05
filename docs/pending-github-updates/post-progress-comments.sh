#!/usr/bin/env bash
set -euo pipefail

# The comment batch is reconciled. This command is read-only and snapshots
# current issue criteria/comments; it never posts or closes issues.

readonly REPOSITORY='Kaffeianted-Kodemonkey/app.archeryshootfinder'
readonly EXPECTED_ACCOUNT='kfn8dkodemonkey'
readonly SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SNAPSHOT_DIR="$SCRIPT_DIR"
readonly SNAPSHOT_PATH="${SNAPSHOT_DIR}/github-issues-58-51.snapshot.json"
readonly BACKLOG_SNAPSHOT_PATH="${SNAPSHOT_DIR}/github-redesign-backlog.snapshot.json"

if [[ "${1:-}" == "--snapshot-redesign-backlog" && $# -eq 1 ]]; then
  readonly BACKLOG_ISSUES=(50 52 53 54 55 57 59 60 66)
  command -v gh >/dev/null || { printf 'Required command not found: gh\n' >&2; exit 1; }
  command -v python3 >/dev/null || { printf 'Required command not found: python3\n' >&2; exit 1; }
  [[ ! -e "$BACKLOG_SNAPSHOT_PATH" ]] || {
    printf 'Snapshot already exists; refusing to overwrite: %s\n' "$BACKLOG_SNAPSHOT_PATH" >&2
    exit 1
  }

  if ! account="$(gh api user --jq .login 2>&1)"; then
    printf 'GitHub identity request failed; no snapshot was written.\n%s\n' "$account" >&2
    exit 1
  fi
  if [[ "$account" != "$EXPECTED_ACCOUNT" ]]; then
    printf 'Authenticated account mismatch (expected %s); no snapshot was written.\n' "$EXPECTED_ACCOUNT" >&2
    exit 1
  fi

  readonly BACKLOG_TEMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/asfinder-redesign-issues.XXXXXX")"
  trap 'rm -rf -- "$BACKLOG_TEMP_DIR"' EXIT

  for number in "${BACKLOG_ISSUES[@]}"; do
    if ! gh api "repos/${REPOSITORY}/issues/${number}" > "${BACKLOG_TEMP_DIR}/issue-${number}.json" 2> "${BACKLOG_TEMP_DIR}/issue-${number}.error"; then
      printf 'Could not retrieve #%s; stopping without saving a partial snapshot.\n' "$number" >&2
      cat "${BACKLOG_TEMP_DIR}/issue-${number}.error" >&2
      exit 1
    fi
    if ! gh api --paginate -q '.[]' "repos/${REPOSITORY}/issues/${number}/comments" > "${BACKLOG_TEMP_DIR}/comments-${number}.jsonl" 2> "${BACKLOG_TEMP_DIR}/comments-${number}.error"; then
      printf 'Could not retrieve comments for #%s; stopping without saving a partial snapshot.\n' "$number" >&2
      cat "${BACKLOG_TEMP_DIR}/comments-${number}.error" >&2
      exit 1
    fi
  done

  python3 - "$BACKLOG_TEMP_DIR" "$BACKLOG_SNAPSHOT_PATH" "$REPOSITORY" "${BACKLOG_ISSUES[*]}" <<'PY'
from datetime import datetime, timezone
import json
from pathlib import Path
import sys

temp_dir, target, repository = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
numbers = [int(value) for value in sys.argv[4].split()]
issues = {}
for number in numbers:
    issue = json.loads((temp_dir / f"issue-{number}.json").read_text())
    if issue.get("number") != number:
        raise SystemExit(f"GitHub response number mismatch for #{number}")
    comments_path = temp_dir / f"comments-{number}.jsonl"
    comments = [json.loads(line) for line in comments_path.read_text().splitlines() if line.strip()]
    issues[str(number)] = {
        "kind": "pull_request" if "pull_request" in issue else "issue",
        "number": number,
        "title": issue.get("title"),
        "state": issue.get("state"),
        "body": issue.get("body"),
        "url": issue.get("html_url"),
        "closedAt": issue.get("closed_at"),
        "labels": issue.get("labels", []),
        "milestone": issue.get("milestone"),
        "comments": comments,
    }
snapshot = {
    "repository": repository,
    "retrievedAtUtc": datetime.now(timezone.utc).isoformat(),
    "issues": issues,
}
with target.open("x") as output:
    json.dump(snapshot, output, indent=2, ensure_ascii=False)
    output.write("\n")
PY

  printf 'Saved read-only redesign criteria/comments snapshot: %s\n' "$BACKLOG_SNAPSHOT_PATH"
  python3 - "$BACKLOG_SNAPSHOT_PATH" <<'PY'
import json
from pathlib import Path
import sys

snapshot = json.loads(Path(sys.argv[1]).read_text())
for number, item in snapshot["issues"].items():
    print(f"#{number}: {item['kind']} {item['state']} — {item['title']} ({len(item['comments'])} comments)")
PY
  exit 0
fi

if [[ "${1:-}" != "--snapshot-58-51" || $# -ne 1 ]]; then
  printf 'Usage: bash docs/pending-github-updates/post-progress-comments.sh {--snapshot-58-51|--snapshot-redesign-backlog}\n' >&2
  exit 2
fi

command -v gh >/dev/null || { printf 'Required command not found: gh\n' >&2; exit 1; }
command -v python3 >/dev/null || { printf 'Required command not found: python3\n' >&2; exit 1; }
[[ ! -e "$SNAPSHOT_PATH" ]] || {
  printf 'Snapshot already exists; refusing to overwrite: %s\n' "$SNAPSHOT_PATH" >&2
  exit 1
}

if ! account="$(gh api user --jq .login 2>&1)"; then
  printf 'GitHub identity request failed; no snapshot was written.\n%s\n' "$account" >&2
  exit 1
fi
if [[ "$account" != "$EXPECTED_ACCOUNT" ]]; then
  printf 'Authenticated account mismatch (expected %s); no snapshot was written.\n' "$EXPECTED_ACCOUNT" >&2
  exit 1
fi

readonly TEMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/asfinder-issue-snapshot.XXXXXX")"
trap 'rm -rf -- "$TEMP_DIR"' EXIT

for issue in 58 51; do
  if ! issue_json="$(gh issue view "$issue" --repo "$REPOSITORY" --json number,title,state,body,url,closedAt,labels,milestone,comments 2>&1)"; then
    printf 'Could not read #%s in %s; stopping without writing a partial snapshot.\n%s\n' \
      "$issue" "$REPOSITORY" "$issue_json" >&2
    exit 1
  fi
  if ! printf '%s' "$issue_json" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d.get("number") in (58,51)' >/dev/null 2>&1; then
    printf 'GitHub returned invalid issue data for #%s; stopping without writing a snapshot.\n' "$issue" >&2
    exit 1
  fi
  printf '%s' "$issue_json" > "${TEMP_DIR}/issue-${issue}.json"
done

python3 - "$TEMP_DIR" "$SNAPSHOT_PATH" "$REPOSITORY" <<'PY'
from datetime import datetime, timezone
import json
from pathlib import Path
import sys

temp_dir, target, repository = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
issues = {}
for number in (58, 51):
    issue = json.loads((temp_dir / f"issue-{number}.json").read_text())
    if issue.get("number") != number:
        raise SystemExit(f"Issue response number mismatch for #{number}")
    issues[str(number)] = issue
snapshot = {
    "repository": repository,
    "retrievedAtUtc": datetime.now(timezone.utc).isoformat(),
    "issues": issues,
}
with target.open("x") as output:
    json.dump(snapshot, output, indent=2, ensure_ascii=False)
    output.write("\n")
PY

printf 'Saved read-only issue snapshot: %s\n' "$SNAPSHOT_PATH"
python3 - "$SNAPSHOT_PATH" <<'PY'
import json
from pathlib import Path
import sys

snapshot = json.loads(Path(sys.argv[1]).read_text())
for number in ("58", "51"):
    issue = snapshot["issues"][number]
    print(f"#{number}: {issue['state']} — {issue['title']} ({len(issue.get('comments', []))} comments)")
PY
