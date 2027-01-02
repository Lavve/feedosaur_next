-- What the AI service of a user wrote about an article, so that it is only
-- asked and paid for once.
CREATE TABLE article_summaries (
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  article_id  INTEGER NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
  -- A hash of the language and the text. Another one means that it is outdated.
  source      TEXT NOT NULL,
  summary     TEXT NOT NULL,
  created_at  INTEGER NOT NULL,
  PRIMARY KEY (user_id, article_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX article_summaries_article ON article_summaries (article_id);
