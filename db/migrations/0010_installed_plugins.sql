-- Plugins from other repositories. The ones in src/plugins/ are not here.
CREATE TABLE installed_plugins (
  id              INTEGER PRIMARY KEY AUTOINCREMENT, -- never used again, since data is saved with it
  repository      TEXT NOT NULL UNIQUE COLLATE NOCASE, -- on GitHub, such as owner/name
  manifest        TEXT NOT NULL CHECK (json_valid(manifest)), -- plugin.json
  code            TEXT NOT NULL,     -- plugin.js. Only the worker runs it, see src/worker/pluginBox.ts
  revision        INTEGER NOT NULL DEFAULT 1, -- raised when all articles must be done again
  latest_version  TEXT NOT NULL,     -- in the repository, when it was last checked
  checked_at      INTEGER NOT NULL,
  error           TEXT               -- why it was turned off, in English from the plugin
) STRICT;
