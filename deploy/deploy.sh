#!/usr/bin/env bash
# Updates Feedosaur to the latest version. Run as root:
#
#   bash /opt/feedosaur/app/deploy/deploy.sh
#   bash /opt/feedosaur/app/deploy/deploy.sh --rollback
#   bash /opt/feedosaur/app/deploy/deploy.sh --release v2026.12.1
#
# Builds beside the version that is running, so a failed build changes nothing.
# The previous version is kept for --rollback. The database is never touched
# here; it is backed up in DATA_DIR/backups before it is upgraded.
set -euo pipefail

BASE_DIR=/opt/feedosaur
APP_DIR="$BASE_DIR/app"
RELEASE_DIR="$BASE_DIR/current"
APP_USER=feedosaur
SERVICES=(feedosaur feedosaur-worker)
# Read by the app while auto-update.sh runs this
STEP_FILE="$BASE_DIR/update-step"

as_app() {
  runuser -u "$APP_USER" -- env HOME="$BASE_DIR" CI=true \
    bash -c "cd '$APP_DIR' && $1"
}

# Only for show, so it may never stop an update
set_step() {
  echo "$1" 2> /dev/null > "$STEP_FILE" || true
}

is_healthy() {
  local port
  port="$(sed -n 's/^PORT=//p' /etc/feedosaur.env)"
  for _ in $(seq 1 30); do
    if curl -fs -o /dev/null "http://localhost:${port:-3000}/api/health"; then
      # The worker stops at once if something is wrong
      sleep 2
      systemctl is-active --quiet "${SERVICES[@]}"
      return
    fi
    sleep 1
  done
  return 1
}

restart_and_check() {
  echo "==> Restarting"
  systemctl restart "${SERVICES[@]}"
  if is_healthy; then
    echo "✔ Feedosaur $(node -p "require('$RELEASE_DIR/package.json').version") is running"
    return
  fi
  echo "✖ Feedosaur did not start. See why:" >&2
  echo "    journalctl -u feedosaur -u feedosaur-worker -n 50 --no-pager" >&2
  if [ -d "$RELEASE_DIR.old" ]; then
    echo "  Go back to the previous version:" >&2
    echo "    bash $APP_DIR/deploy/deploy.sh --rollback" >&2
  fi
  exit 1
}

rollback() {
  if [ ! -d "$RELEASE_DIR.old" ]; then
    echo "There is no previous version" >&2
    exit 1
  fi
  echo "==> Going back to the previous version"
  rm -rf "$RELEASE_DIR.failed"
  mv "$RELEASE_DIR" "$RELEASE_DIR.failed"
  mv "$RELEASE_DIR.old" "$RELEASE_DIR"
  restart_and_check
}

update() {
  local release="${1:-}"
  echo "==> Getting ${release:-the latest version}"
  set_step getting
  if [ -n "$release" ]; then
    as_app "git fetch --quiet --tags origin && git merge --ff-only 'refs/tags/$release'"
  else
    as_app "git pull --ff-only"
  fi
  echo "==> Installing packages"
  set_step installing
  as_app "pnpm install --frozen-lockfile"
  echo "==> Building"
  set_step building
  as_app "pnpm build"
  set_step restarting

  as_app "rm -rf '$RELEASE_DIR.new' \
    && cp -a .next/standalone '$RELEASE_DIR.new' \
    && cp -a .next/static '$RELEASE_DIR.new/.next/static' \
    && cp dist/worker.cjs '$RELEASE_DIR.new/worker.cjs' \
    && if [ -d public ]; then cp -a public '$RELEASE_DIR.new/public'; fi"

  install -m 644 "$APP_DIR"/deploy/*.service "$APP_DIR"/deploy/*.timer \
    "$APP_DIR"/deploy/*.path \
    /etc/systemd/system/
  systemctl daemon-reload
  systemctl enable --quiet --now feedosaur-update.timer feedosaur-update.path

  rm -rf "$RELEASE_DIR.old"
  if [ -d "$RELEASE_DIR" ]; then
    mv "$RELEASE_DIR" "$RELEASE_DIR.old"
  fi
  mv "$RELEASE_DIR.new" "$RELEASE_DIR"
  restart_and_check
}

# In a function, since git may replace this file while it runs
main() {
  if [ "$(id -u)" -ne 0 ]; then
    echo "Run this as root" >&2
    exit 1
  fi
  cd /
  case "${1:-}" in
    --rollback) rollback ;;
    --release) update "${2:?Which version?}" ;;
    '') update ;;
    *)
      echo "Unknown choice: $1" >&2
      exit 1
      ;;
  esac
  exit
}

main "$@"
