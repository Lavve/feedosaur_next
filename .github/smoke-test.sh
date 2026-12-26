#!/usr/bin/env bash
# Starts what a server runs, to see that the build works outside the project.
# Run "pnpm build" first.
set -euo pipefail

work="$(mktemp -d)"
app_pid=''
trap 'if [ -n "$app_pid" ]; then kill "$app_pid"; fi; rm -rf "$work"' EXIT

cp -a .next/standalone "$work/app"
cp dist/worker.cjs "$work/app/worker.cjs"
cd "$work/app"
export DATA_DIR="$work/data" PORT=3999 NODE_ENV=production

node server.js &
app_pid=$!
curl --silent --show-error --fail --retry 20 --retry-delay 1 --retry-connrefused \
  "http://localhost:$PORT/api/health"
echo
curl --silent --show-error --fail --output /dev/null "http://localhost:$PORT/setup"

node worker.cjs --once
echo 'The app and the worker start'
