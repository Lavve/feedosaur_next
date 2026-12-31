<img src="public/icons/logo.svg" width="96" alt="">

# Feedosaur

**Dinosaurs died out. RSS didn't.**
A self-hosted RSS reader with powerful features.

> Early development. Expect changes.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.png">
    <img src="docs/screenshots/desktop-light.png" width="100%" alt="An open article in the list, on a computer">
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/phone-list-dark.png">
    <img src="docs/screenshots/phone-list-light.png" width="32%" alt="The list of articles on a phone, with categories at the top">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/phone-article-dark.png">
    <img src="docs/screenshots/phone-article-light.png" width="32%" alt="An open article on a phone">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/phone-feeds-dark.png">
    <img src="docs/screenshots/phone-feeds-light.png" width="32%" alt="Feeds in their categories on a phone">
  </picture>
</p>

## Installation

Open the address when Feedosaur has started and create your account before you make it reachable from the internet: the first visitor becomes the administrator.

### Docker

Save [`compose.yaml`](compose.yaml) in an empty folder and start it from there:

```sh
docker compose up -d
```

Feedosaur is then at port 3200. The image works on PCs and on ARM, such as a Raspberry Pi.

| | |
| --- | --- |
| Update | `docker compose pull && docker compose up -d` |
| Choose a version | Change `latest` in `compose.yaml` to one from the [releases](https://github.com/Lavve/feedosaur_next/releases), such as `2026.12.1`, or to `edge` for what is not released yet |
| Database and its backups | The volume `feedosaur`, in the container `/data` |
| Logs | `docker compose logs` |

If you use a folder instead of a volume, it must belong to user 1000: `chown 1000:1000 <folder>`.

### Without Docker

For Debian 12 or later, for example in an LXC with 1 GB of memory and 8 GB of disk. Run as root:

```sh
apt-get update && apt-get install -y git
git clone https://github.com/Lavve/feedosaur_next.git /opt/feedosaur/app
bash /opt/feedosaur/app/deploy/install.sh
```

| | |
| --- | --- |
| Update | `bash /opt/feedosaur/app/deploy/deploy.sh` |
| Go back to the previous version | `bash /opt/feedosaur/app/deploy/deploy.sh --rollback` |
| Settings | `/etc/feedosaur.env` |
| Database and its backups | `/var/lib/feedosaur` |
| Logs | `journalctl -u feedosaur -u feedosaur-worker` |

### New versions

The worker asks GitHub every six hours whether there is a new version, and administrators can ask at once under **Settings → Updates**. When there is one, they see an orange dot on **Settings**, and what is new on the same page. Nothing about your server or your feeds is sent. **Look for new versions** under **Settings → Features** turns off the questions, also those about plugins, and automatic updates with them. The button still works.

Without Docker, the same page has a button, **Update now**, and you can turn on **Update automatically** to have new releases installed at night. The previous version comes back if one does not start. `journalctl -u 'feedosaur*' -n 200` shows what happened. If the button or the choice is missing, the page says what to do.

With Docker, a line in cron does the same, though without going back:

```sh
30 3 * * * cd /path/to/feedosaur && docker compose pull --quiet && docker compose up -d
```

## On the phone

Feedosaur can be installed as an app, and then opens without the browser around it.

- **Android:** open it in Chrome and choose **Add to home screen** in the menu, then **Install**. Feedosaur also shows up when you share a site from another app, to find its feed.
- **iPhone and iPad:** open it in Safari, press **Share** and choose **Add to Home Screen**. Safari does not let web apps show up when you share, so copy the address of the site and paste it under **Library → Feeds → Add feed**.

Put the app behind a reverse proxy with a certificate first. Android only installs apps over HTTPS, and it keeps your password safe on every phone.

## In the browser

The extension for Chrome and Edge adds the feeds of the site you are on, and shows the number of unread on its icon.

1. Install it from the [Chrome Web Store](https://chromewebstore.google.com/detail/feedosaur/hbpgodfnfgkedhbaodhcdmdfcpmmbojo). Edge first asks you to allow extensions from other stores.
2. Create a key in Feedosaur under **Settings → API**, with the access **Read and change**.
3. Click the icon, and fill in the address of your Feedosaur and the key.

The browser updates it by itself. The key is kept in the browser without encryption, so use one of its own that you can delete.

If you installed it from a zip file before, remove that one first. It does not update itself.

To build it yourself, run `pnpm install` and `pnpm extension:build`. Then open `chrome://extensions` or `edge://extensions`, turn on **Developer mode**, choose **Load unpacked** and the folder `dist/extension`. The folder `extension` is only the source, and gives an error that `version` is missing.

## Plugins

Administrators turn on plugins under **Settings → Plugins**, and can install more from GitHub with **Add plugin**. Plugins from other repositories are not made or checked by us, and we take no responsibility for their quality or what they do. They run in a closed box, where they can read articles but not reach the internet, your files, accounts or passwords. [CONTRIBUTING.md](CONTRIBUTING.md#plugins) describes how to make one.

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

In development, copy `.env.example` to `.env.local` and change it there. On a server they are in `/etc/feedosaur.env`, and with Docker under `environment` in `compose.yaml`.

| Variable | Description |
| --- | --- |
| `DATA_DIR` | Folder for the database and its backups. Required in production, `./data` in development. |
| `ALLOWED_PRIVATE_HOSTS` | Hosts on your own network that feeds may be fetched from and notifications sent to, separated by commas, such as `rss-bridge.lan,192.0.2.10`. All other private addresses are blocked. |
| `TZ` | Time zone that decides when a new day starts in the statistics, such as `Europe/Stockholm`. The one of the server if it is not set, which is UTC with Docker. |

## Notifications

You can get a notification about new articles, either all of them or those that match a filter, and when a feed stops working. You can also be told about new sign-ins to your account. Administrators can be told about new versions, updates of plugins, people who join, the clean-up and problems on the server. Add where they go under **Settings → Notifications**: ntfy, Telegram, Discord, Slack or a webhook of your own. The page shows the steps for each.

A **template** decides when a notification is sent, to which services and with what text. One about new articles can be for all feeds, or for the feeds or categories you choose, and is sent right away, at most once an hour or at most once a day. One about the clean-up can be sent every time, or only when something was deleted. Make as many as you like, and choose templates in each filter.

- **On your own network**, such as Home Assistant: add the host to `ALLOWED_PRIVATE_HOSTS`.
- **A webhook of your own** gets a `POST` with JSON:

```json
{
  "event": "filter",
  "title": "New in Meteorites (1)",
  "text": "• Large rock heading this way\nhttps://example.com/1",
  "filter": "Meteorites",
  "count": 1,
  "articles": [
    {
      "title": "Large rock heading this way",
      "url": "https://example.com/1",
      "feed": "The Cretaceous Times",
      "category": "Space",
      "date": "2026-12-28T09:30:00.000Z"
    }
  ],
  "unread": 12,
  "time": "2026-12-28T09:31:00.000Z",
  "app": {
    "name": "Feedosaur",
    "version": "2026.12.18",
    "url": "https://rss.example.com"
  }
}
```

When feeds stop working, `event` is `feed` and there is a `feeds` list with `title`, `url` and `error`. For a new version, `event` is `update`, with `version`, `changes` and `url`. The others are:

| `event` | Fields |
| --- | --- |
| `article` | `count` and `articles`, as for a filter |
| `signin` | `device` |
| `plugin` | `count` and `plugins`, a list with `name` and `version` |
| `member` | `member` |
| `cleanup` | `removedArticles`, `removedBackups`, `databaseBytes` and `freeBytes` |
| `problem` | `problem`, with `code` (`cleanup`, `disk` or `plugin`) and what is known about it |

**Send a test** sends an example with `event` set to `filter`, and `"test": true` so that you can tell it apart.

In **Home Assistant**, the fields are in `trigger.json`:

- `trigger.json.event` tells what it is about. With the condition below, only problems on the server get through:

  ```yaml
  condition: template
  value_template: "{{ trigger.json.event == 'problem' }}"
  ```

- `trigger.json.unread` is the number of unread articles.
- `trigger.json.articles` is the list of new articles, each with `title`, `url`, `feed`, `category` (`null` if the feed has none) and `date`.

## Forgotten password

An administrator can create a link for a new password under **Settings → Users**.

If the administrator has forgotten it, run this on the server. It asks for a new password and signs the user out everywhere.

With Docker:

```sh
docker exec -it feedosaur node scripts/reset-password.mjs you@example.com
```

Without Docker:

```sh
cd /opt/feedosaur/app
runuser -u feedosaur -- env NODE_NO_WARNINGS=1 DATA_DIR=/var/lib/feedosaur node scripts/reset-password.mjs you@example.com
```

## Two-step sign-in

Everyone can turn it on for their own account under **Settings → your name**. Signing in then also takes a code from an authenticator app, such as Aegis, Google Authenticator or 1Password. It works without HTTPS and without internet, but the clocks of the phone and the server must be right. API keys and the browser extension are not affected.

Without HTTPS, others on the same network can still read your password and take over a device that is signed in. Two-step sign-in does not protect against that.

Turning it on gives you ten recovery codes, for when the phone is gone. If they are gone too, an administrator can turn it off under **Settings → Users**. For the only administrator, add `--turn-off-two-step` to the command under [Forgotten password](#forgotten-password):

```sh
docker exec -it feedosaur node scripts/reset-password.mjs you@example.com --turn-off-two-step
```

The database has to keep what the codes are calculated from, so look after your backups.

## Contributing

Bug reports, ideas and code are welcome, and so are translations, which need no coding. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[AGPL-3.0](LICENSE)
