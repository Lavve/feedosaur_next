# Feedosaur

**Dinosaurs died out. RSS didn't.**
A self-hosted RSS reader with powerful features.

> Early development. Nothing to install yet.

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

In development, put these in `.env.local`. In production, both the app and the worker need them.

| Variable | Description |
| --- | --- |
| `DATA_DIR` | Folder for the database and its backups. Required in production, `./data` in development. |
| `ALLOWED_PRIVATE_HOSTS` | Hosts on your own network that feeds may be fetched from, separated by commas, such as `rss-bridge.lan,192.0.2.10`. All other private addresses are blocked. |

## Forgotten password

Run this in the project folder on the server. It asks for a new password and signs the user out everywhere.

```sh
DATA_DIR=/path/to/data pnpm user:password you@example.com
```

## Languages

The texts are in `messages/`, one file for every language. To add a language:

1. Copy `messages/en.json` to a file named after the language, such as `messages/sv.json`, and translate it. Texts that you leave out are shown in English.
2. Add the language to `LOCALES` in `src/i18n/locales.ts`.

The app follows the language of the browser until the user chooses another one in the settings.

## License

[AGPL-3.0](LICENSE)
