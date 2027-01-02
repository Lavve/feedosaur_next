-- Everyone gets the template with a summary by AI, turned off. New users get
-- theirs from TEMPLATE_PRESETS in src/constants/notifications.ts.
INSERT INTO notification_templates (user_id, event, preset, enabled, frequency)
SELECT id, 'article', 'summary', 0, 'day' FROM users;
