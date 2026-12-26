#!/usr/bin/env bash
# Starts an image with an empty database: docker/smoke-test.sh <image>
set -euo pipefail

image="$1"
name="feedosaur-test-$$"
trap 'docker rm --force --volumes "$name" > /dev/null 2>&1 || true' EXIT

docker run --detach --name "$name" --publish 127.0.0.1:3998:3200 "$image" > /dev/null
for _ in $(seq 1 60); do
  status="$(docker inspect --format '{{.State.Health.Status}}' "$name")"
  if [ "$status" = healthy ] || [ "$(docker inspect --format '{{.State.Running}}' "$name")" = false ]; then
    break
  fi
  sleep 1
done
logs="$(docker logs "$name" 2>&1)"
echo "$logs"
[ "$status" = healthy ]
curl --silent --show-error --fail --output /dev/null http://127.0.0.1:3998/setup
[[ "$logs" == *'The worker is running'* ]]

docker stop --timeout 10 "$name" > /dev/null
[ "$(docker inspect --format '{{.State.ExitCode}}' "$name")" = 0 ]
echo 'The image starts and stops'
