-- If a template about the clean-up is only sent when something was deleted.
-- Those that exist are still sent every time.
ALTER TABLE notification_templates ADD COLUMN skips_empty INTEGER NOT NULL DEFAULT 1
  CHECK (skips_empty IN (0, 1));

UPDATE notification_templates SET skips_empty = 0 WHERE event = 'cleanup';
