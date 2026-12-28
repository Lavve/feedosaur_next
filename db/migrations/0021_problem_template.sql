-- Everyone gets the template for problems on the server, since nobody would
-- look for it before there is one. Only administrators see it and get it.
INSERT INTO notification_templates (user_id, event, preset)
SELECT id, 'problem', 'problem' FROM users;
