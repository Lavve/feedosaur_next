#!/usr/bin/env bash
# Lists what is new and what is fixed since the last version, from the messages
# of the commits. A message can have several lines with feat or fix.
set -euo pipefail
# Without it, letters such as å are cut in half
export LC_ALL=C.UTF-8

last="$(git describe --tags --abbrev=0 --match 'v*' 2> /dev/null || true)"
messages="$(git log --reverse --format=%B ${last:+"$last"..HEAD})"

print_section() {
  local lines
  lines="$(sed -nE "s/^$2(\([^)]*\))?!?: *(.*)/\2/p" <<< "$messages")"
  if [ -n "$lines" ]; then
    printf '## %s\n\n' "$1"
    # With a capital letter first, as in a sentence, and each line only once
    sed -E 's/^(.)/- \U\1/' <<< "$lines" | awk '!seen[$0]++'
    echo
  fi
}

print_section New feat
print_section Fixed fix
