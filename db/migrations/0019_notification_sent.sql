-- When something, also a test, last reached the target. NULL = never.
ALTER TABLE notification_targets ADD COLUMN sent_at INTEGER;
