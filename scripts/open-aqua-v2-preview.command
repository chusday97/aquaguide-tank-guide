#!/bin/zsh
# Open the Aqua V2 local preview from its actual Mac.
# No login daemon, production release, or network binding beyond loopback.
set -u
cd "${0:A:h}/.." || exit 1
PORT="${AQUA_V2_PREVIEW_PORT:-4178}"
URL="http://127.0.0.1:${PORT}/"
echo "Aqua V2 本地预览（仅供测试）"
if /usr/bin/curl -fsS --max-time 2 "http://127.0.0.1:${PORT}/health" | /usr/bin/grep -q '"local_shadow"'; then
  echo "本地预览正在运行，正在 Chrome 中打开……"
  /usr/bin/open -a 'Google Chrome' "${URL}" || /usr/bin/open "${URL}"
  exit 0
fi
if ! command -v node >/dev/null 2>&1; then
  echo "未找到 node。请在已配置 Node 的终端运行此脚本。"
  printf '按回车退出：'; read -r _
  exit 1
fi
# This Terminal session owns the preview process. When you close it, the
# server stops. Restart simply by double-clicking this .command again.
(
  for n in {1..35}; do
    if /usr/bin/curl -fsS --max-time 1 "http://127.0.0.1:${PORT}/health" >/dev/null 2>&1; then
      /usr/bin/open -a 'Google Chrome' "${URL}" || /usr/bin/open "${URL}"
      exit 0
    fi
    /bin/sleep 0.25
  done
  echo "本地预览未能启动，请检查终端错误。"
) &
echo "正在启动本地预览：${URL}"
exec node --import tsx scripts/serve-aqua-v2-preview.ts
