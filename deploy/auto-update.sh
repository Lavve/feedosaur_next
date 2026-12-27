#!/usr/bin/env bash
# Installs the latest release, if an administrator has turned it on in the
# settings. Run every night by feedosaur-update.timer.
set -euo pipefail

BASE_DIR=/opt/feedosaur
APP_DIR="$BASE_DIR/app"
RELEASE_DIR="$BASE_DIR/current"
FAILED_FILE="$BASE_DIR/failed-update"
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
    const row = db.prepare("SELECT value FROM app_settings WHERE key = ?").get("app.updates")
    process.exit(row && JSON.parse(row.value).isAutomatic === true ? 0 : 1)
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

# In a function, since git may replace this file while it runs
main() {
  cd /
  if ! is_turned_on; then
    echo "Automatic updates are turned off"
    exit
  fi

  local running latest
  running="$(get_running)"
  latest="$(get_latest)"
  if [ "$(printf '%s\n' "$running" "$latest" | sort -V | tail -n 1)" = "$running" ]; then
    echo "$running is the latest version"
    exit
  fi
  if [ "$(cat "$FAILED_FILE" 2> /dev/null)" = "$latest" ]; then
    echo "$latest did not start the last time, so it is left alone"
    exit
  fi

  echo "Updating from $running to $latest"
  if bash "$APP_DIR/deploy/deploy.sh" --release "$latest"; then
    rm -f "$FAILED_FILE"
    exit
  fi
  if [ "$(get_running)" = "$running" ]; then
    echo "$latest could not be built. Trying again tomorrow" >&2
    exit 1
  fi
  echo "$latest" > "$FAILED_FILE"
  bash "$APP_DIR/deploy/deploy.sh" --rollback
  echo "$latest did not start, so $running is running again" >&2
  exit 1
}

main "$@"
