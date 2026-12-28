-- Which new articles a template is about. A template whose feeds or categories
-- are all removed sends nothing.
ALTER TABLE notification_templates ADD COLUMN source TEXT NOT NULL DEFAULT 'all'
  CHECK (source IN ('all', 'feeds', 'categories'));

CREATE TABLE notification_template_feeds (
  template_id      INTEGER NOT NULL REFERENCES notification_templates (id) ON DELETE CASCADE,
  subscription_id  INTEGER NOT NULL REFERENCES subscriptions (id) ON DELETE CASCADE,
  PRIMARY KEY (template_id, subscription_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX notification_template_feeds_subscription
  ON notification_template_feeds (subscription_id);

CREATE TABLE notification_template_categories (
  template_id  INTEGER NOT NULL REFERENCES notification_templates (id) ON DELETE CASCADE,
  category_id  INTEGER NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
  PRIMARY KEY (template_id, category_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX notification_template_categories_category
  ON notification_template_categories (category_id);
