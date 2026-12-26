# Feedosaur

**Dinosaurs died out. RSS didn't.**
A self-hosted RSS reader with powerful features.

> Early development. Nothing to install yet.

## Development

Requires Node.js 22.13 or later and pnpm.

```sh
pnpm install
pnpm dev
```

Open http://localhost:3200. The database is created in `data/` on the first start.

## Configuration

| Variable | Description |
| --- | --- |
| `DATA_DIR` | Folder for the database and its backups. Required in production, `./data` in development. |

## License

[AGPL-3.0](LICENSE)
