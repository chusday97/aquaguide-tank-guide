#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
PYTHON=/usr/local/bin/python3.14
SCRIPT="scripts/aqua_m2_fishbase_v24_private_staging.py"
case "${1:-}" in
  "") ;;
  bmelf) SCRIPT="scripts/aqua_m2_bmelf_1998_group_gap_batch.py" ;;
  *) echo "AQUA_M2_UNKNOWN_STAGING_GENERATOR" >&2; exit 1 ;;
esac
if [ ! -x "$PYTHON" ]; then
 echo "AQUA_M2_BULK_REQUIRES_PYTHON_3_14" >&2; exit 1
fi
if "$PYTHON" -c "import duckdb; assert duckdb.__version__=='1.4.2'" >/dev/null 2>&1; then
 exec "$PYTHON" "$SCRIPT"
fi
# Reuse pinned Mac uv wheel cache; no network or project package installation.
for d in "$HOME"/.cache/uv/archive-v0/*/duckdb; do
 [ -d "$d" ] || continue
 base="$(dirname "$d")"
 if PYTHONPATH="$base" "$PYTHON" -c "import duckdb; assert duckdb.__version__=='1.4.2'" >/dev/null 2>&1; then
  exec env PYTHONPATH="$base" "$PYTHON" "$SCRIPT"
 fi
done
echo "AQUA_M2_DUCKDB_1_4_2_NOT_INSTALLED_OR_CACHED" >&2
exit 1
