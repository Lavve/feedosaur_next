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

## Configuration

| Variable | Description |
| --- | --- |
| `DATA_DIR` | Folder for the database and its backups. Required in production, `./data` in development. |

## Forgotten password

Run this in the project folder on the server. It asks for a new password and signs the user out everywhere.

```sh
DATA_DIR=/path/to/data pnpm user:password you@example.com
```

## License

[AGPL-3.0](LICENSE)
