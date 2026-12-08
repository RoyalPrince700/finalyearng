/**
 * Offline sanity check for FYN's retrieval engine (no database needed).
 *
 * Usage (from the backend folder):
 *   node scripts/checkHelpSearch.js
 */
const { HELP_ARTICLES } = require('../data/helpArticles');
const { searchHelp } = require('../services/helpSearch');

const CASES = [
  { question: 'how do I generate project topics', expected: 'generate-project-topics' },
  { question: 'how do I generate project', expected: 'generate-project-topics' },
  { question: 'how do I generate topics', expected: 'generate-project-topics' },
  { question: 'how do I create a project', expected: 'use-a-topic' },
  { question: 'how do I write my chapters', expected: 'write-project-chapters' },
  { question: 'how do I generate chapter 1', expected: 'write-project-chapters' },
  { question: 'how do I create a questionnaire', expected: 'questionnaire-overview' },
  { question: 'how do I download my project', expected: 'download-export' },
  { question: 'how do I export to pdf', expected: 'download-export' },
  { question: 'how do I share my survey', expected: 'publish-questionnaire' },
  { question: 'I forgot my password', expected: 'create-account' },
  { question: 'I did not get the confirmation email', expected: 'email-verification' },
  { question: 'my ai limit reached', expected: 'ai-quota' },
  { question: 'my project is not showing', expected: 'fix-common-problems' },
  { question: 'can I use AI for my project', expected: 'academic-integrity' },
  { question: 'how do I change my department', expected: 'complete-profile' },
  { question: 'how do I upload my chapter file', expected: 'edit-and-import-chapters' },
  { question: 'where are my old chats', expected: 'conversations' },
  { question: 'how do I save an AI answer', expected: 'saved-content' },
  { question: 'is my university listed', expected: 'universities' },
  { question: 'what is the capital of france', expected: null },
  { question: 'how do I cook jollof rice', expected: null }
];

let failures = 0;

CASES.forEach(({ question, expected }) => {
  const { matched, best, alternatives } = searchHelp(HELP_ARTICLES, question);

  if (expected === null) {
    if (matched) {
      failures += 1;
      console.log(`✗ "${question}" -> should not match, got ${best.article.slug} (${best.score})`);
    } else {
      console.log(`✓ "${question}" -> correctly not matched`);
    }
    return;
  }

  if (!matched) {
    failures += 1;
    console.log(`✗ "${question}" -> no confident match (expected ${expected})`);
    console.log(`   closest: ${alternatives[0]?.slug || 'none'}`);
    return;
  }

  if (best.article.slug !== expected) {
    failures += 1;
    console.log(`✗ "${question}" -> ${best.article.slug} (${best.score}), expected ${expected}`);
    return;
  }

  console.log(`✓ "${question}" -> ${best.article.slug} (${best.score})`);
});

console.log(`\n${CASES.length - failures}/${CASES.length} cases passed`);
process.exit(failures ? 1 : 0);
