---
name: local-agent
description: Operate the always-on local setup on the user's WSL2 machine. Covers the systemd user services (website on :3000; agent timer and Ollama installed but disabled), the Windows keep-alive, and the local JSON data backend. Use when the site is down or empty, the agent isn't running, or to change its schedule.
---

# Local 24/7 agent (WSL2 + systemd)

Installed by `deploy/install-local-agent.sh` (idempotent; `--uninstall`, `--no-ollama`, `--no-windows-keepalive`). Unit templates live in `deploy/systemd/` (`@REPO@` is replaced at install time) and are copied to `~/.config/systemd/user/`.

| Unit | What |
| --- | --- |
| `chips-web.service` | `npm run build` then `next start -p 3000`, `Restart=always`. The site is static, so after `git pull` restart it (`systemctl --user restart chips-web`) to show new data. |
| `chips-agent.timer` → `chips-agent.service` | `agents/automated_pipeline.py --limit 40 --new-facilities review` every 6 h (`Persistent=true` catches up after sleep/shutdown) |
| `chips-ollama.service` | **Disabled** (nothing uses it since the cloud agent took over). `/usr/local/bin/ollama serve` on 127.0.0.1:11434; re-enable with `systemctl --user enable --now chips-ollama` if you run the local agent with `--provider ollama`. |

Always-on requirements (done by the installer):
- `loginctl enable-linger ammar` keeps user services running without a login session.
- Windows Startup launcher `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\MyChipsTracker-KeepWSLAlive.vbs` runs `wsl.exe -d Ubuntu --exec sleep infinity` hidden at logon, so WSL doesn't idle-stop. A scheduled task was rejected (needs admin).
- Nothing runs while Windows is off or asleep. The timer catches up afterwards.

## Data backend
- `DATA_BACKEND=local` (in `.env.local`): the website reads and the agent writes `data/facilities.json` (committed snapshot) and `data/nss_news.json` (agent output, committed by the cloud agent). Writes are atomic.
- The snapshot was rebuilt on 2026-11-29 by replaying the historical seed/fix scripts against a fake Supabase (`agents/scripts/replay/replay.sh` → `build_snapshot.py`), because the Supabase project `ryclerlmtgaejpslywuh` no longer resolves (NXDOMAIN).
- To go back to Supabase: create a project, apply `supabase/migrations/`, load `data/facilities.json`, set `DATA_BACKEND=supabase` + keys.

## Operate
```bash
systemctl --user status chips-web                  # the only unit that normally runs
systemctl --user start chips-agent.service          # run the agent now
journalctl --user -u chips-agent -n 50 --no-pager   # last agent run
journalctl --user -u chips-web -f
systemctl --user restart chips-web                  # after code changes (rebuilds)
systemctl --user list-timers chips-agent.timer
```
Change the schedule: edit `deploy/systemd/chips-agent.timer`, re-run the installer.

## Gotchas
- Claude Code's Bash sandbox proxies localhost and blocks systemd/D-Bus. Run `systemctl --user` and `curl localhost:3000` with the sandbox disabled.
- `pkill -f "<pattern>"` inside a Bash call can kill the calling shell (exit 144) when the pattern appears in the command line. Kill by PID instead.
- Two near-duplicate rows (e.g. `aemulus-corporation` vs `aemulus-corporation-berhad`) came from the historical seeds. Clean them up via the `facility-data` skill.

## Changelog
- 2026-11-29: Created. Supabase was gone; added the local JSON backend, recovered the 105-facility snapshot via replay, and installed systemd services, linger and the Windows Startup keep-alive.
- 2026-11-29: The agent now also reads the RSS feeds and writes `data/agent_status.json` (header freshness). After code changes run `systemctl --user restart chips-web` (it rebuilds).
- 2026-11-29: After editing `data/facilities.json` or the gazetteer, run `venv/bin/python agents/automated_pipeline.py --relink` so stored news points at the right facilities.
- 2026-11-29: **The cloud agent (GitHub Actions) is now the writer of `data/nss_news.json`.** The local `chips-agent.timer` is disabled to avoid git conflicts; `chips-web` still runs. Run `git pull` to refresh local data. Re-enable the local agent only if you stop the cloud job: `systemctl --user enable --now chips-agent.timer`.
- 2026-11-29: Disabled `chips-ollama` (unused; frees memory). The site is now fully static, so new data needs `git pull` + `systemctl --user restart chips-web`.
