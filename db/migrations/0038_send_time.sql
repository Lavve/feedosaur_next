-- Minutes after midnight in the time zone of the user, for a template about
-- new articles that sends once a day at that time. Null = as its frequency.
ALTER TABLE notification_templates ADD COLUMN send_minute INTEGER
  CHECK (send_minute BETWEEN 0 AND 1439);

-- Null until a browser has told it, and then the one of the server is used.
ALTER TABLE users ADD COLUMN time_zone TEXT;
