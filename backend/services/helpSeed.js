const HelpArticle = require('../models/HelpArticle');
const { HELP_ARTICLES } = require('../data/helpArticles');

/**
 * Upsert the code-defined knowledge base into MongoDB.
 * Safe to run on every boot: it only rewrites the documented fields.
 */
const seedHelpArticles = async ({ quiet = false } = {}) => {
  if (!HELP_ARTICLES.length) return { upserted: 0, modified: 0 };

  const operations = HELP_ARTICLES.map((article) => ({
    updateOne: {
      filter: { slug: article.slug },
      update: {
        $set: {
          ...article,
          isActive: true
        }
      },
      upsert: true
    }
  }));

  const result = await HelpArticle.bulkWrite(operations, { ordered: false });
  const upserted = result.upsertedCount || 0;
  const modified = result.modifiedCount || 0;

  if (!quiet && (upserted || modified)) {
    console.log(`🤖 FYN knowledge base synced (${upserted} added, ${modified} updated)`);
  }

  return { upserted, modified };
};

const ensureHelpContent = async () => {
  try {
    const result = await seedHelpArticles({ quiet: true });
    if (result.upserted > 0) {
      console.log(`🤖 FYN knowledge base ready with ${result.upserted} new guide(s)`);
    }
  } catch (error) {
    console.warn('FYN knowledge base sync skipped:', error.message);
  }
};

module.exports = {
  seedHelpArticles,
  ensureHelpContent
};
