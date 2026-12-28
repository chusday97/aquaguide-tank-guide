#!/usr/bin/env bash
# Aqua P0-2 — exact 32-file v2 Preview bootstrap. No GitHub push, no Production.
set -Eeuo pipefail
export GIT_TERMINAL_PROMPT=0

PUBLIC_REPO="https://github.com/chusday97/aquaguide-tank-guide.git"
REMOTE_MAIN_SHA="e446d9876714898e6aca72c83b09154abd9db3d2"
CANONICAL_HEAD_SHA="500e60f9f84b5a9591f9e24e3c7267028fd05f5a"
HEAD_BUNDLE_SHA256="03138ea0675f9994a3694225814957baaf4975f40b8fe3e1a19d58a956ffd14e"
OVERLAY_SHA256="e3272f47230990feaea3a50dc8f8e80016fd3b18c3928464a89cecc669737f55"
GIT_BUNDLE=".aqua-p0-2-unpushed-head.bundle"
OVERLAY="aqua-p0-2-exact32-v2.tar.gz"
SOURCE=".aqua-p0-2-exact32-src"

echo "[P0-2 Preview] verifying uploaded artifact checksums"
cat aqua-p0-2-head.partaa aqua-p0-2-head.partab aqua-p0-2-head.partac > "$GIT_BUNDLE"
printf '%s  %s\n' "$HEAD_BUNDLE_SHA256" "$GIT_BUNDLE" | sha256sum -c --status
printf '%s  %s\n' "$OVERLAY_SHA256" "$OVERLAY" | sha256sum -c --status

echo "[P0-2 Preview] fetching public baseline read-only; no GitHub push"
git clone --filter=blob:none --single-branch --no-checkout --branch main "$PUBLIC_REPO" "$SOURCE"
actual_remote_sha="$(git -C "$SOURCE" rev-parse HEAD)"
if [[ "$actual_remote_sha" != "$REMOTE_MAIN_SHA" ]]; then
  echo "[P0-2 Preview] wrong remote main $actual_remote_sha; refusing nonidentical release" >&2
  exit 41
fi

git -C "$SOURCE" bundle verify "../$GIT_BUNDLE"
git -C "$SOURCE" fetch --no-tags "../$GIT_BUNDLE" HEAD
git -C "$SOURCE" checkout --detach "$CANONICAL_HEAD_SHA"
actual_head_sha="$(git -C "$SOURCE" rev-parse HEAD)"
if [[ "$actual_head_sha" != "$CANONICAL_HEAD_SHA" ]]; then
  echo "[P0-2 Preview] HEAD mismatch; refusing release" >&2
  exit 42
fi

tar -xzf "$OVERLAY" -C "$SOURCE"
echo "[P0-2 Preview] installing exact lockfile and building in isolated source"
(
  cd "$SOURCE"
  npm ci --no-audit --no-fund
  VITE_GIT_SHA="$OVERLAY_SHA256" \
  VITE_PREVIEW_BRANCH="aqua-p0-2-exact32-v2" \
  VERCEL_GIT_COMMIT_REF="aqua-p0-2-exact32-v2" \
  npm run build
  test -s dist/index.html
  test ! -d dist/care-guides-handdrawn
)

mv "$SOURCE/dist" ./dist
cat > dist/__aqua_release.json <<EOF
{"kind":"aqua-p0-2-exact32-v2-vercel-preview","artifactSha256":"$OVERLAY_SHA256","baseGitHead":"$CANONICAL_HEAD_SHA","remoteBaseCommit":"$REMOTE_MAIN_SHA","selectedFiles":32,"target":"preview","production":false}
EOF
echo "[P0-2 Preview] release artifact exact SHA: $OVERLAY_SHA256"
