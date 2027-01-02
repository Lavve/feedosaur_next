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

Open the address when Feedosaur has started and create your account before you make it reachable from the internet: the first visitor becomes the administrator. Search engines are asked not to show any of its pages, so you do not need a `robots.txt`.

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

To read saved articles without a connection, turn on **Read saved articles offline** under **Settings → Articles** on that phone. It keeps the text, but not images, sound or video, and removes it when you sign out. On an iPhone, do it in the app on the home screen.

Put the app behind a reverse proxy with a certificate first. Android only installs apps over HTTPS, offline reading needs it too, and it keeps your password safe on every phone.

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
| `ALLOWED_PRIVATE_HOSTS` | Hosts on your own network that feeds may be fetched from, notifications sent to and an AI service asked on, separated by commas, such as `rss-bridge.lan,192.0.2.10`. All other private addresses are blocked. |
| `TZ` | Time zone that decides when a new day starts in the statistics, such as `Europe/Stockholm`. Notifications use it only until the app knows the time zone of the user. The one of the server if it is not set, which is UTC with Docker. |

## Filters

A filter can hide articles, mark them as read, save them or send a notification, as soon as they come in. [How filters work](docs/filters.md) describes the conditions, with examples.

## Notifications

You can get a notification about new articles, either all of them or those that match a filter, and when a feed stops working. You can also be told about new sign-ins to your account. Administrators can be told about new versions, updates of plugins, people who join, the clean-up and problems on the server. Add where they go under **Settings → Notifications**: the device you are using, ntfy, Telegram, Discord, Slack or a webhook of your own. The page shows the steps for each.

What has happened is also listed under **Events**, without any service: feeds that stop working, sign-ins and, for administrators, what is about the server. What has been solved is marked as read by itself.

[More about notifications](docs/notifications.md): devices, templates, what a webhook gets and Home Assistant.

## AI

Everyone can connect an AI service under **Settings → AI**: Anthropic, DeepSeek, Google, Groq, Mistral, OpenAI, OpenRouter, xAI, Ollama on your own server, or the address of another one that follows the standard of OpenAI. It is used for a [summary of new articles](docs/notifications.md#summary-by-ai) in a notification, and for the button that summarizes an article. The button is shown when a service is connected, and is chosen under **Settings → Articles**.

- The text of articles is sent to the service, but only by what uses AI.
- Articles from feeds with a password in the address are never sent.
- Most services charge for what is used. A subscription to their app is usually not enough. The summary of an article is saved for the one who asked for it, so that it is only paid for once.
- The key is saved without encryption in the database, and comes along in its backups.
- A model on your own network must be added to `ALLOWED_PRIVATE_HOSTS`, such as `ollama`.
- Administrators can turn it off for everyone under **Settings → Features**.

## Accounts

- [Forgotten password](docs/accounts.md#forgotten-password): an administrator can create a link for a new one under **Settings → Users**. There is also a command for the server, if the administrator is the one who has forgotten it.
- [Two-step sign-in](docs/accounts.md#two-step-sign-in): everyone can turn it on for their own account under **Settings → your name**.

## Languages

Feedosaur is in English, Swedish, German, French, Spanish and Brazilian Portuguese. The German, French, Spanish and Portuguese texts were translated by AI, and nobody who speaks the language has read them yet.

- **Does something sound odd?** [Tell us what it should say](https://github.com/Lavve/feedosaur_next/issues/new?template=text.yml). Even a single word helps.
- **Is your language missing?** [Add it](CONTRIBUTING.md#add-a-language). You do not have to know how to code.

## Contributing

Bug reports, ideas and code are welcome, and so are translations, which need no coding. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[AGPL-3.0](LICENSE)
