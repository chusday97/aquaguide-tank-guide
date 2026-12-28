#!/bin/zsh
# AquaGuide original React care page + isolated local Ollama V2 Q&A.
# Localhost only; no Git, database, production or public router changes.
set -u
cd "${0:A:h}/.." || exit 1
PORT="${AQUA_LOCAL_QA_V2_PORT:-3121}"
URL="http://127.0.0.1:${PORT}/care"
echo "AquaGuide · 真实 React 本地问答预览"
echo "地址：${URL}"
echo "注意：仅实验性 V2，知识引用与科学质量尚未通过正式验收。"
if /usr/bin/curl --noproxy '*' --silent --max-time 2 -D - -o /dev/null "${URL}" | /usr/bin/grep -qi 'x-aqua-preview: local-experimental-not-production'; then
  echo "已检测到本地预览，直接打开浏览器。"
  /usr/bin/open -a "Google Chrome" "${URL}" || /usr/bin/open "${URL}"
  exit 0
fi
if ! command -v node >/dev/null 2>&1; then
  echo "Node 不可用。请从安装了 Node 的终端启动。"
  printf '按回车关闭：'; read -r _
  exit 1
fi
(
  for i in {1..90}; do
    if /usr/bin/curl --noproxy '*' --silent --max-time 1 -D - -o /dev/null "${URL}" | /usr/bin/grep -qi 'x-aqua-preview: local-experimental-not-production'; then
      /usr/bin/open -a "Google Chrome" "${URL}" || /usr/bin/open "${URL}"
      exit 0
    fi
    /bin/sleep 0.3
  done
  echo "本地服务未在启动窗口内就绪，请查看终端报错。"
) &
echo "正在本机启动 Aqua V2，关闭此终端窗口会停止服务。"
exec env AQUA_LOCAL_QA_V2_FRONTEND=1 AQUA_LOCAL_QA_V2_PORT="${PORT}" node --import tsx scripts/serve-aqua-v2-frontend-preview.ts
