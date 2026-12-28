#!/usr/bin/env bash
# Tells a chat in Telegram about a new version, or that main could not be built.
# Does nothing without TELEGRAM_TOKEN and TELEGRAM_CHAT_ID.
set -euo pipefail
export LC_ALL=C.UTF-8

if [ -z "${TELEGRAM_TOKEN:-}" ] || [ -z "${TELEGRAM_CHAT_ID:-}" ]; then
  echo "Telegram is not set up"
  exit 0
fi

page="https://github.com/$GITHUB_REPOSITORY"
if [ "$RESULT" = success ]; then
  notes="$(gh release view "v$VERSION" --repo "$GITHUB_REPOSITORY" --json body --jq .body)"
  # Headings are written with ## in the release, which Telegram shows as it is
  notes="$(sed -E 's/\r$//; /^$/d; s/^## /\n/; s/^- /• /' <<< "$notes")"
  # Telegram takes 4096 characters
  text="✅ Feedosaur $VERSION is released
${notes:+${notes:0:3500}
}
$page/releases/tag/v$VERSION"
else
  text="❌ Feedosaur${VERSION:+ $VERSION} could not be built

$page/actions/runs/$GITHUB_RUN_ID"
fi

curl --silent --show-error --fail-with-body --output /dev/null \
  --data-urlencode "chat_id=$TELEGRAM_CHAT_ID" \
  --data-urlencode "text=$text" \
  --data disable_web_page_preview=true \
  "https://api.telegram.org/bot$TELEGRAM_TOKEN/sendMessage"
