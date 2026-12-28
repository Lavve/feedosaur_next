-- A template is a whole notification: when, to which targets and with what text.
ALTER TABLE notification_templates RENAME TO old_notification_templates;

CREATE TABLE notification_templates (
  id           INTEGER PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  event        TEXT NOT NULL,
  -- The texts in messages/ that are used where a column below is NULL. They
  -- follow the language of the user. Title and body are NULL together.
  preset       TEXT NOT NULL,
  name         TEXT,
  title        TEXT,
  body         TEXT,
  enabled      INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  -- 1 = also the targets that are added later. 0 = only those in the table below,
  -- so a template whose targets are all removed sends nothing.
  all_targets  INTEGER NOT NULL DEFAULT 1 CHECK (all_targets IN (0, 1)),
  CHECK ((title IS NULL) = (body IS NULL))
) STRICT;

CREATE INDEX notification_templates_user ON notification_templates (user_id);

CREATE TABLE notification_template_targets (
  template_id  INTEGER NOT NULL REFERENCES notification_templates (id) ON DELETE CASCADE,
  target_id    INTEGER NOT NULL REFERENCES notification_targets (id) ON DELETE CASCADE,
  PRIMARY KEY (template_id, target_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX notification_template_targets_target
  ON notification_template_targets (target_id);

-- The templates that a filter uses when it notifies.
CREATE TABLE filter_templates (
  filter_id    INTEGER NOT NULL REFERENCES filters (id) ON DELETE CASCADE,
  template_id  INTEGER NOT NULL REFERENCES notification_templates (id) ON DELETE CASCADE,
  PRIMARY KEY (filter_id, template_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX filter_templates_template ON filter_templates (template_id);

-- New users get theirs from TEMPLATE_PRESETS in src/constants/notifications.ts.
-- What the user has changed and turned off comes along. The examples are off.
WITH presets (position, preset, event, setting) AS (
  VALUES (1, 'filter', 'filter', '$.notifiesFilters'),
         (2, 'feed', 'feed', '$.notifiesFailingFeeds'),
         (3, 'update', 'update', '$.notifiesUpdates'),
         (4, 'count', 'filter', NULL),
         (5, 'short', 'filter', NULL)
)
INSERT INTO notification_templates (user_id, event, preset, title, body, enabled)
SELECT u.id, p.event, p.preset, o.title, o.body,
  p.setting IS NOT NULL AND COALESCE(json_extract(u.settings, p.setting), 1)
FROM users u
CROSS JOIN presets p
LEFT JOIN old_notification_templates o ON o.user_id = u.id AND o.event = p.preset
ORDER BY u.id, p.position;

INSERT INTO filter_templates (filter_id, template_id)
SELECT fi.id, t.id FROM filters fi
JOIN notification_templates t ON t.user_id = fi.user_id AND t.preset = 'filter'
WHERE fi.notifies = 1;

DROP TABLE old_notification_templates;

UPDATE users SET settings = json_remove(
  settings, '$.notifiesFilters', '$.notifiesFailingFeeds', '$.notifiesUpdates'
);
