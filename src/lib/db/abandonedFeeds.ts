import { getDb } from '@/lib/db/client'

const HAS_NO_SUBSCRIBER =
  'NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.feed_id = f.id)'

/** Must run in a transaction. */
export const removeAbandonedFeeds = () => {
  getDb().exec(`
    DELETE FROM articles
    WHERE feed_id IN (SELECT f.id FROM feeds f WHERE ${HAS_NO_SUBSCRIBER})
      AND NOT EXISTS (SELECT 1 FROM article_states st
                      WHERE st.article_id = articles.id
                        AND st.saved_at IS NOT NULL);
    DELETE FROM feeds AS f
    WHERE ${HAS_NO_SUBSCRIBER}
      AND NOT EXISTS (SELECT 1 FROM articles a WHERE a.feed_id = f.id);
  `)
}
