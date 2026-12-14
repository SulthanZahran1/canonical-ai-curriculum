#!/usr/bin/env bash
# Deploy site/ and presentation/ (to /deck) from canonical-ai-curriculum main
# to labs.zahranm.dev/curriculum/. Runs from a systemd user timer or with --once.
set -euo pipefail

FORCE=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --once)
      shift
      ;;
    --force)
      FORCE=1
      shift
      ;;
    -h|--help)
      echo "Usage: $0 [--once] [--force]"
      exit 0
      ;;
    *)
      echo "Unknown argument: $1" >&2
      exit 2
      ;;
  esac
done

REPO=/home/dev/hosted_projects/canonical-ai-curriculum
REMOTE=https://github.com/SulthanZahran1/canonical-ai-curriculum
BRANCH=main
SITE_ROOT=/home/dev/hosted_projects/labs-site/site
RELEASES="$SITE_ROOT/.curriculum-releases"
TARGET="$SITE_ROOT/curriculum"
STATE=/home/dev/.cache/canonical-ai-curriculum-deploy.sha
PROBE_URL=https://labs.zahranm.dev/curriculum/

mkdir -p "$RELEASES" /home/dev/.cache

log() { printf '[%s] %s\n' "$(date -Is)" "$*"; }

if [[ ! -d "$REPO/.git" ]]; then
  log "cloning $REMOTE"
  git clone --depth 1 --branch "$BRANCH" "$REMOTE" "$REPO"
else
  git -C "$REPO" fetch --depth 1 origin "$BRANCH"
fi

sha=$(git -C "$REPO" rev-parse "origin/$BRANCH")
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { log "bad sha: $sha"; exit 1; }
short_sha="${sha:0:12}"

if [[ "$FORCE" -eq 0 ]] \
   && [[ -f "$STATE" && "$(tr -d '[:space:]' < "$STATE")" == "$sha" ]] \
   && [[ -L "$TARGET" ]] \
   && [[ "$(readlink "$TARGET")" == ".curriculum-releases/$short_sha" ]] \
   && [[ -f "$RELEASES/$short_sha/.hosted-commit" ]] \
   && [[ "$(tr -d '[:space:]' < "$RELEASES/$short_sha/.hosted-commit")" == "$sha" ]]; then
  exit 0
fi

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

git -C "$REPO" archive "$sha" site presentation | tar -x -C "$work"
[[ -f "$work/site/index.html" ]] || { log "archive missing site/index.html"; exit 1; }
[[ -f "$work/presentation/index.html" ]] || { log "archive missing presentation/index.html"; exit 1; }

release="$RELEASES/$short_sha"
rm -rf "$release"
mkdir -p "$release/deck"
cp -a "$work/site/." "$release/"
cp -a "$work/presentation/." "$release/deck/"
printf '%s\n' "$sha" > "$release/.hosted-commit"

if [[ -d "$TARGET" && ! -L "$TARGET" ]]; then
  mv "$TARGET" "$RELEASES/legacy-$(date +%Y%m%dT%H%M%S)"
fi

tmp="$SITE_ROOT/.curriculum.swap"
rm -f "$tmp"
ln -s ".curriculum-releases/$short_sha" "$tmp"
mv -Tf "$tmp" "$TARGET"

find "$RELEASES" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' 2>/dev/null \
  | sort -rn | tail -n +6 | cut -d' ' -f2- | xargs -r rm -rf

code=$(curl -fsS -o /dev/null -w '%{http_code}' --max-time 20 "$PROBE_URL" || true)
[[ "$code" == "200" ]] || { log "deployed but probe $PROBE_URL returned HTTP $code"; exit 1; }

printf '%s\n' "$sha" > "$STATE"
log "deployed $short_sha ($code)"
