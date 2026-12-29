-- How often a template about new articles sends: 'now', 'hour' or 'day'.
ALTER TABLE notification_templates ADD COLUMN frequency TEXT NOT NULL DEFAULT 'hour'
  CHECK (frequency IN ('now', 'hour', 'day'));

-- When its last message was made, which the frequency is counted from.
ALTER TABLE notification_templates ADD COLUMN notified_at INTEGER;

-- When a message from it last reached a target.
ALTER TABLE notification_templates ADD COLUMN sent_at INTEGER;

ALTER TABLE notification_deliveries ADD COLUMN template_id INTEGER
  REFERENCES notification_templates (id) ON DELETE SET NULL;

CREATE INDEX notification_deliveries_template
  ON notification_deliveries (template_id);

-- Each template has its own queue, since they do not send at the same time.
CREATE TABLE notification_template_articles (
  template_id  INTEGER NOT NULL REFERENCES notification_templates (id) ON DELETE CASCADE,
  article_id   INTEGER NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
  created_at   INTEGER NOT NULL,
  PRIMARY KEY (template_id, article_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX notification_template_articles_article
  ON notification_template_articles (article_id);

INSERT INTO notification_template_articles (template_id, article_id, created_at)
SELECT t.id, na.article_id, na.created_at
FROM notification_articles na
JOIN articles a ON a.id = na.article_id
JOIN subscriptions s ON s.feed_id = a.feed_id
JOIN notification_templates t ON t.user_id = s.user_id
WHERE t.event = 'article' AND t.enabled = 1;

DROP TABLE notification_articles;

INSERT INTO notification_templates (user_id, event, preset, enabled)
SELECT id, 'article', 'article', 0 FROM users
WHERE id NOT IN (
  SELECT user_id FROM notification_templates WHERE event = 'article'
);
