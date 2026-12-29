#!/usr/bin/env bash
# Installs the latest release. Run every night by feedosaur-update.timer, if an
# administrator has turned it on in the settings, and by feedosaur-update.path
# when an administrator has asked for it.
set -euo pipefail

BASE_DIR=/opt/feedosaur
APP_DIR="$BASE_DIR/app"
RELEASE_DIR="$BASE_DIR/current"
FAILED_FILE="$BASE_DIR/failed-update"
# Read by the app: running, notBuilt or notStarted
STATUS_FILE="$BASE_DIR/update-status"
# Written by deploy.sh, and only read by the app while the status is running
STEP_FILE="$BASE_DIR/update-step"
REQUEST_FILE=/var/lib/feedosaur/update-now
ENV_FILE=/etc/feedosaur.env
APP_USER=feedosaur

as_app() {
  runuser -u "$APP_USER" -- env HOME="$BASE_DIR" "$@"
}

is_turned_on() {
  local data_dir
  data_dir="$(sed -n 's/^DATA_DIR=//p' "$ENV_FILE")"
  as_app NODE_NO_WARNINGS=1 DATA_DIR="$data_dir" node -e '
    const { DatabaseSync } = require("node:sqlite")
    const db = new DatabaseSync(`${process.env.DATA_DIR}/feedosaur.db`, { readOnly: true })
    const read = key => {
      const row = db.prepare("SELECT value FROM app_settings WHERE key = ?").get(key)
      return row ? JSON.parse(row.value) : {}
    }
    const isOn = read("app.updates").isAutomatic === true && read("features").updates !== false
    process.exit(isOn ? 0 : 1)
  '
}

get_running() {
  node -p "'v' + require('$RELEASE_DIR/package.json').version"
}

get_latest() {
  as_app git -C "$APP_DIR" fetch --quiet --tags origin main
  as_app git -C "$APP_DIR" tag --list 'v*' --merged FETCH_HEAD \
    | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -n 1
}

finish() {
  if [ "$(cat "$STATUS_FILE" 2> /dev/null)" = running ]; then
    echo notBuilt > "$STATUS_FILE"
  fi
}

# In a function, since git may replace this file while it runs
main() {
  cd /
  local is_requested=false
  if [ -e "$REQUEST_FILE" ]; then
    is_requested=true
  elif ! is_turned_on; then
    echo "Automatic updates are turned off"
    exit
  fi
  trap finish EXIT
  rm -f "$STEP_FILE" || true
  echo running > "$STATUS_FILE"
  # After the status, so that the app always finds one of them. If it is left,
  # systemd starts this again
  as_app rm -f "$REQUEST_FILE"

  local running latest
  running="$(get_running)"
  latest="$(get_latest)"
  if [ "$(printf '%s\n' "$running" "$latest" | sort -V | tail -n 1)" = "$running" ]; then
    echo "$running is the latest version"
    rm -f "$STATUS_FILE"
    exit
  fi
  if ! $is_requested && [ "$(cat "$FAILED_FILE" 2> /dev/null)" = "$latest" ]; then
    echo notStarted > "$STATUS_FILE"
    echo "$latest did not start the last time, so it is left alone"
    exit
  fi

  echo "Updating from $running to $latest"
  if bash "$APP_DIR/deploy/deploy.sh" --release "$latest"; then
    rm -f "$FAILED_FILE" "$STATUS_FILE"
    exit
  fi
  if [ "$(get_running)" = "$running" ]; then
    echo "$latest could not be built" >&2
    exit 1
  fi
  echo "$latest" > "$FAILED_FILE"
  echo notStarted > "$STATUS_FILE"
  bash "$APP_DIR/deploy/deploy.sh" --rollback
  echo "$latest did not start, so $running is running again" >&2
  exit 1
}

main "$@"
