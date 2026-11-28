#!/usr/bin/env bash
# Install the always-on local setup (WSL2 + systemd):
#   chips-web.service     website on http://localhost:3000, restarts on failure
#   chips-agent.timer     ingestion agent every 6 h (catches up after downtime)
#   chips-ollama.service  optional free local LLM (only if ollama is installed)
# Usage: deploy/install-local-agent.sh [--no-ollama] [--no-windows-keepalive]
#        deploy/install-local-agent.sh --uninstall
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
UNIT_DIR="$HOME/.config/systemd/user"
UNITS=(chips-web.service chips-agent.service chips-agent.timer chips-ollama.service)
WITH_OLLAMA=1; WITH_KEEPALIVE=1

for arg in "$@"; do
  case "$arg" in
    --no-ollama) WITH_OLLAMA=0 ;;
    --no-windows-keepalive) WITH_KEEPALIVE=0 ;;
    --uninstall)
      systemctl --user disable --now chips-agent.timer chips-web.service chips-ollama.service 2>/dev/null || true
      for u in "${UNITS[@]}"; do rm -f "$UNIT_DIR/$u"; done
      systemctl --user daemon-reload
      if command -v cmd.exe >/dev/null; then
        d="$(wslpath "$(cmd.exe /c 'echo %APPDATA%' 2>/dev/null | tr -d '\r')")/Microsoft/Windows/Start Menu/Programs/Startup"
        rm -f "$d/MyChipsTracker-KeepWSLAlive.vbs"
      fi
      echo "Uninstalled."; exit 0 ;;
    *) echo "unknown option: $arg"; exit 2 ;;
  esac
done

[ -x "$REPO/venv/bin/python" ] || { echo "Missing venv: python3 -m venv venv && venv/bin/pip install -r agents/requirements.txt"; exit 1; }
"$REPO/venv/bin/pip" install -q -r "$REPO/agents/requirements.txt"
[ -d "$REPO/node_modules" ] || (cd "$REPO" && npm ci)

mkdir -p "$UNIT_DIR"
for u in chips-web.service chips-agent.service chips-agent.timer; do
  sed "s#@REPO@#$REPO#g" "$REPO/deploy/systemd/$u" > "$UNIT_DIR/$u"
done
if [ "$WITH_OLLAMA" = 1 ] && [ -x /usr/local/bin/ollama ]; then
  cp "$REPO/deploy/systemd/chips-ollama.service" "$UNIT_DIR/"
fi

# Keep user services running without an open login session.
loginctl enable-linger "$USER" 2>/dev/null || sudo loginctl enable-linger "$USER"

systemctl --user daemon-reload
systemctl --user enable --now chips-web.service chips-agent.timer
[ -f "$UNIT_DIR/chips-ollama.service" ] && systemctl --user enable --now chips-ollama.service

# WSL stops the distro when no Windows process uses it. A hidden launcher in the
# Windows Startup folder (no admin needed) keeps it running from logon.
STARTUP_VBS=""
if command -v cmd.exe >/dev/null; then
  APPDATA_WIN="$(cmd.exe /c 'echo %APPDATA%' 2>/dev/null | tr -d '\r')"
  STARTUP_DIR="$(wslpath "$APPDATA_WIN")/Microsoft/Windows/Start Menu/Programs/Startup"
  STARTUP_VBS="$STARTUP_DIR/MyChipsTracker-KeepWSLAlive.vbs"
fi
if [ "$WITH_KEEPALIVE" = 1 ] && [ -n "$STARTUP_VBS" ] && [ -d "$STARTUP_DIR" ]; then
  printf 'CreateObject("WScript.Shell").Run "wsl.exe -d %s --exec sleep infinity", 0, False\r\n' \
    "${WSL_DISTRO_NAME:-Ubuntu}" > "$STARTUP_VBS"
  echo "Windows keep-alive installed: $STARTUP_VBS"
fi

echo
systemctl --user --no-pager list-timers chips-agent.timer || true
echo
echo "Website:  http://localhost:3000   (first start builds the app; give it ~1 min)"
echo "Logs:     journalctl --user -u chips-agent -f      |  journalctl --user -u chips-web -f"
echo "Run now:  systemctl --user start chips-agent.service"
if [ -f "$UNIT_DIR/chips-ollama.service" ]; then
  echo "LLM:      ollama pull qwen2.5:7b   (optional ~4.7 GB; the agent uses it automatically once pulled)"
fi
