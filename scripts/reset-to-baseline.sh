#!/usr/bin/env bash
# Put main back to the tagged baseline (PR "Install Novus" applied, nothing else) after a demo.
#
#   scripts/reset-to-baseline.sh             show what would change, then ask
#   scripts/reset-to-baseline.sh --yes       do it without asking
#   scripts/reset-to-baseline.sh --dry-run   only show
#
# 1. saves where main is now as a tag demo-YYYYMMDD-HHMM (so nothing is lost)
# 2. closes open PRs from Novus and deletes remote novus/* branches
# 3. force-pushes main to the baseline tag; the push redeploys GitHub Pages
# Does not touch Novus: deactivate or reset the app there by hand.
set -euo pipefail
BASE="baseline-installed"; DRY=0; YES=0
for a in "$@"; do case "$a" in --dry-run) DRY=1;; --yes) YES=1;; -h|--help) sed -n '2,11p' "$0"; exit 0;; *) echo "Unknown option: $a" >&2; exit 2;; esac; done
REPO="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
git fetch -q origin --tags
git rev-parse -q --verify "refs/tags/$BASE" >/dev/null || { echo "Tag $BASE not found" >&2; exit 1; }
NOW="$(git rev-parse origin/main)"; BASESHA="$(git rev-parse "$BASE^{commit}")"
SAVE="demo-$(date +%Y%m%d-%H%M)"
PRS="$(gh pr list --repo "$REPO" --state open --json number,author,headRefName --jq '.[]|select(.author.login=="app/novus-by-pendo" or (.headRefName|startswith("novus/")))|.number')"
BRANCHES="$(gh api "repos/$REPO/git/matching-refs/heads/novus/" --jq '.[].ref|sub("^refs/heads/";"")')"
echo "Repo: $REPO"; echo "main now:  $NOW"; echo "baseline: $BASESHA ($BASE)"
echo "Commits to drop from main: $(git rev-list --count "$BASESHA..$NOW")"
echo "Save current main as tag: $SAVE"
echo "Open Novus PRs to close: ${PRS:-none}"; echo "Branches to delete: ${BRANCHES:-none}"
(( DRY )) && { echo; echo "Dry run: nothing changed."; exit 0; }
if [[ "$NOW" == "$BASESHA" && -z "$PRS$BRANCHES" ]]; then echo "Already at baseline."; exit 0; fi
if (( ! YES )); then read -r -p $'\nProceed? (yes/no) ' r; [[ "$r" == yes ]] || { echo Cancelled.; exit 0; }; fi
if [[ "$NOW" != "$BASESHA" ]]; then git tag "$SAVE" "$NOW"; git push -q origin "$SAVE"; fi
for n in $PRS; do gh pr close "$n" --repo "$REPO" >/dev/null && echo "Closed #$n"; done
for b in $BRANCHES; do gh api -X DELETE "repos/$REPO/git/refs/heads/$b" >/dev/null && echo "Deleted $b"; done
if [[ "$NOW" != "$BASESHA" ]]; then git push -q --force origin "$BASESHA:refs/heads/main"; echo "main reset to $BASE"; fi
echo "Done. Remaining, by hand: deactivate or reset the app in Novus."
