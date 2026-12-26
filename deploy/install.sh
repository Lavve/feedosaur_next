#!/usr/bin/env bash
# Installs Feedosaur on Debian 12 or later. Safe to run again.
#
#   git clone https://github.com/Lavve/feedosaur_next.git /opt/feedosaur/app
#   bash /opt/feedosaur/app/deploy/install.sh
set -euo pipefail

BASE_DIR=/opt/feedosaur
APP_DIR="$BASE_DIR/app"
APP_USER=feedosaur
ENV_FILE=/etc/feedosaur.env
NODE_MAJOR=26

if [ "$(id -u)" -ne 0 ]; then
  echo "Run this as root" >&2
  exit 1
fi
if [ ! -f "$APP_DIR/deploy/install.sh" ]; then
  echo "The project must be in $APP_DIR" >&2
  exit 1
fi

echo "==> Packages"
apt-get update -qq
apt-get install -y -qq ca-certificates curl git gnupg

if ! command -v node >/dev/null || [ "$(node -p 'parseInt(process.versions.node)')" -lt "$NODE_MAJOR" ]; then
  echo "==> Node.js $NODE_MAJOR"
  curl -fsSL "https://deb.nodesource.com/setup_$NODE_MAJOR.x" -o /tmp/nodesource.sh
  bash /tmp/nodesource.sh
  rm /tmp/nodesource.sh
  apt-get install -y -qq nodejs
fi

echo "==> pnpm"
npm install --global --silent "$(node -p "require('$APP_DIR/package.json').packageManager")"

echo "==> User and folders"
if ! id "$APP_USER" >/dev/null 2>&1; then
  useradd --system --home-dir "$BASE_DIR" --shell /usr/sbin/nologin "$APP_USER"
fi
chown -R "$APP_USER:$APP_USER" "$BASE_DIR"

if [ ! -f "$ENV_FILE" ]; then
  install -m 640 -g "$APP_USER" "$APP_DIR/deploy/feedosaur.env.example" "$ENV_FILE"
fi

bash "$APP_DIR/deploy/deploy.sh"
systemctl enable --quiet feedosaur feedosaur-worker

cat <<TEXT

Feedosaur is installed. Open http://$(hostname -I | cut -d' ' -f1):3200 and create your
account now: the first visitor becomes the administrator.

Settings:  $ENV_FILE
Update:    bash $APP_DIR/deploy/deploy.sh
TEXT
