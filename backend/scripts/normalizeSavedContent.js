/**
 * One-off maintenance for the SavedContent collection.
 *
 * Run this once after deploying the unique index:
 *   npm run saved-content:normalize
 *
 * It deletes duplicate documents left by earlier versions (keeping the newest
 * copy of each user + section + project) and then builds the unique index. The
 * server also runs the same routine at startup; this script exists so it can be
 * run deliberately, with its output, before a deploy.
 */

const dotenv = require('dotenv');
const connectDB = require('../config/database');
const mongoose = require('mongoose');
const SavedContent = require('../models/SavedContent');
const { dedupeSavedContents } = require('../services/savedContentSync');

dotenv.config();

const run = async () => {
  await connectDB();

  const before = await SavedContent.countDocuments({});
  const removed = await dedupeSavedContents();
  await SavedContent.createIndexes();
  const after = await SavedContent.countDocuments({});

  console.log(`[saved-content] Documents before: ${before}`);
  console.log(`[saved-content] Duplicates removed: ${removed}`);
  console.log(`[saved-content] Documents after:  ${after}`);
  console.log('[saved-content] Unique index { user, category, project } is in place.');

  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error('[saved-content] Normalize failed:', error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
