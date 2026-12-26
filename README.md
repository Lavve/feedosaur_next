<img src="public/icons/logo.svg" width="96" alt="">

# Feedosaur

**Dinosaurs died out. RSS didn't.**
A self-hosted RSS reader with powerful features.

> Early development. Expect changes.

## Installation

For Debian 12 or later, for example in an LXC with 1 GB of memory and 8 GB of disk. Run as root:

```sh
apt-get update && apt-get install -y git
git clone https://github.com/Lavve/feedosaur_next.git /opt/feedosaur/app
bash /opt/feedosaur/app/deploy/install.sh
```

Open the address that is shown and create your account before you make the app reachable from the internet: the first visitor becomes the administrator.

| | |
| --- | --- |
| Update | `bash /opt/feedosaur/app/deploy/deploy.sh` |
| Go back to the previous version | `bash /opt/feedosaur/app/deploy/deploy.sh --rollback` |
| Settings | `/etc/feedosaur.env` |
| Database and its backups | `/var/lib/feedosaur` |
| Logs | `journalctl -u feedosaur -u feedosaur-worker` |

## On the phone

Open the app in Chrome on Android and choose **Add to home screen**, then **Install**. It then opens without the browser around it, and shows up when you share a site from another app, to find its feed.

The browser only allows this over HTTPS, so put the app behind a reverse proxy with a certificate.

## Development

Requires Node.js 22.18 or later and pnpm.

```sh
pnpm install
pnpm dev
```

Open http://localhost:3200. The database is created in `data/` on the first start, and you are asked to create the administrator account.

Create that account before you make the app reachable from the internet: the first visitor becomes the administrator.

The worker fetches the feeds and runs beside the app, in its own terminal:

```sh
pnpm worker
```

To see how a feed is read, without saving anything:

```sh
pnpm feed:check "https://example.com/feed"
```

## Configuration

In development, put these in `.env.local`. On a server they are in `/etc/feedosaur.env`.

| Variable | Description |
| --- | --- |
| `DATA_DIR` | Folder for the database and its backups. Required in production, `./data` in development. |
| `ALLOWED_PRIVATE_HOSTS` | Hosts on your own network that feeds may be fetched from, separated by commas, such as `rss-bridge.lan,192.0.2.10`. All other private addresses are blocked. |

## Forgotten password

Run this on the server. It asks for a new password and signs the user out everywhere.

```sh
cd /opt/feedosaur/app
runuser -u feedosaur -- env NODE_NO_WARNINGS=1 DATA_DIR=/var/lib/feedosaur node scripts/reset-password.mjs you@example.com
```

## Languages

The texts are in `messages/`, one file for every language. To add a language:

1. Copy `messages/en.json` to a file named after the language, such as `messages/sv.json`, and translate it. Texts that you leave out are shown in English.
2. Add the language to `LOCALES` in `src/i18n/locales.ts`.

The app follows the language of the browser until the user chooses another one in the settings.

## License

[AGPL-3.0](LICENSE)
