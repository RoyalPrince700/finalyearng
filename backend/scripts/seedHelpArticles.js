/**
 * Seed the FYN help database from backend/data/helpArticles.js.
 *
 * Usage (from the backend folder):
 *   npm run help:seed
 */
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/database');
const { seedHelpArticles } = require('../services/helpSeed');
const HelpArticle = require('../models/HelpArticle');

const run = async () => {
  await connectDB();

  const result = await seedHelpArticles();
  const total = await HelpArticle.countDocuments({ isActive: true });

  console.log(`FYN help database seeded: ${result.upserted} added, ${result.modified} updated, ${total} active guides.`);

  await mongoose.disconnect();
  process.exit(0);
};

run().catch(async (error) => {
  console.error('FYN help seed failed:', error);
  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    // ignore
  }
  process.exit(1);
});
