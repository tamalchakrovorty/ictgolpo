#!/usr/bin/env bash
# preview.sh — start (or restart) the static preview server for this project.
#
# Idempotent: if the port is already serving, it leaves it alone.
# Called at boot by a `@reboot` cron entry, or run by hand:
#
#   bash scripts/preview.sh          # start on the default port
#   PORT=3300 bash scripts/preview.sh
#   bash scripts/preview.sh stop     # stop the server
#
# Log: /tmp/ictgolpo-preview.log
set -uo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${PORT:-3201}"
LOG="${LOG:-/tmp/ictgolpo-preview.log}"
PYTHON="${PYTHON:-/usr/bin/python3}"

log() { printf '%s  %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"; }

# pid of a server we started (recorded by this script)
pidfile="/tmp/ictgolpo-preview.$PORT.pid"

stop_server() {
  local pid=""
  [[ -f "$pidfile" ]] && pid="$(cat "$pidfile" 2>/dev/null)"
  if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
    kill "$pid" 2>/dev/null && log "stopped pid $pid on port $PORT"
  else
    # fall back to whatever is listening on the port
    local found
    found="$(pgrep -f "http.server $PORT " 2>/dev/null)"
    [[ -n "$found" ]] && kill $found 2>/dev/null && log "stopped pid(s) $found on port $PORT"
  fi
  rm -f "$pidfile"
}

is_up() {
  command -v curl >/dev/null 2>&1 && curl -sf -o /dev/null --max-time 3 "http://127.0.0.1:$PORT/" && return 0
  return 1
}

case "${1:-start}" in
  stop) stop_server; exit 0 ;;
  status)
    if is_up; then log "preview UP on http://localhost:$PORT/ (dir: $DIR)"
    else log "preview DOWN on port $PORT"; fi
    exit 0 ;;
esac

if is_up; then
  log "already serving on port $PORT — nothing to do"
  exit 0
fi

# a stale pid file / half-dead process on the port would block the new one
stop_server

cd "$DIR" || { log "cannot cd to $DIR"; exit 1; }
log "starting preview: http://localhost:$PORT/ (dir: $DIR)"

nohup "$PYTHON" -m http.server "$PORT" --bind 0.0.0.0 \
  >>"$LOG" 2>&1 &
echo $! > "$pidfile"
disown 2>/dev/null || true

# wait briefly so the boot job doesn't exit before the socket is bound
for _ in $(seq 1 15); do
  if is_up; then log "preview ready (pid $(cat "$pidfile"))"; exit 0; fi
  sleep 1
done

log "preview did NOT come up on port $PORT — see $LOG"
exit 1
