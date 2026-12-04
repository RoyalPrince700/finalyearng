const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/database');
const { getAiUsageStats } = require('../services/aiUsageStats');

const usd = (value) => `$${Number(value || 0).toFixed(6)}`;

const printSummary = (summary) => {
  const providers = ['gemini', 'deepseek', 'cache'];
  const todayRows = providers.map((provider) => {
    const usage = summary.today.byProvider[provider];
    return {
      provider,
      requests: usage.requests,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      cachedTokens: usage.cachedTokens
    };
  });

  console.log(`\nAI usage (${summary.timezone})  ${summary.window.from} → ${summary.window.to}`);
  console.log(`\nToday (${summary.today.day}) — Gemini vs DeepSeek vs cache`);
  console.table(todayRows);

  console.log('DeepSeek estimated USD');
  console.table([{
    today: usd(summary.deepseekSpend.todayUsd),
    window: usd(summary.deepseekSpend.windowUsd),
    days: summary.days,
    peakRequests: summary.deepseekSpend.peakRequests,
    rate: 'off-peak $0.15 / $0.003 / $0.60 per 1M (no peak flag stored)'
  }]);

  console.log('Cache hit rate');
  console.table([{
    cacheHitPercent: `${summary.cacheHitRate.percent.toFixed(2)}%`,
    cacheLogHits: summary.cacheHitRate.cacheLogHits,
    totalRequests: summary.cacheHitRate.totalRequests,
    outlinesStored: summary.outlineCache.stored,
    cumulativeHitCount: summary.outlineCache.cumulativeHitCount
  }]);

  console.log('Top cached topics');
  if (summary.outlineCache.topReused.length === 0) {
    console.log('No reused outlines yet.');
  } else {
    console.table(summary.outlineCache.topReused);
  }

  console.log('DeepSeek daily circuit breaker');
  console.table([{
    dayKey: summary.deepseekQuota.dayKey,
    used: summary.deepseekQuota.used,
    limit: summary.deepseekQuota.limit,
    remaining: summary.deepseekQuota.remaining
  }]);
};

const run = async () => {
  await connectDB();
  try {
    const summary = await getAiUsageStats({ days: process.argv[2] });
    printSummary(summary);
  } finally {
    await mongoose.disconnect();
  }
};

run().catch(async (error) => {
  console.error(error.message || error);
  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    // The process is already exiting on failure.
  }
  process.exit(1);
});
