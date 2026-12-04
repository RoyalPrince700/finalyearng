import { SITE_URL } from './site.js';
import { faqEntities } from './homeContent.js';

export const FAQ_PAGE_ITEMS = [
  {
    question: 'Is FinalYearNG free to use?',
    answer:
      'FinalYearNG is free to use for now. You can create an account and generate topics, outlines and chapter drafts at no cost. Pricing will be introduced soon. Sign in is required so your conversations and saved content are kept for you.',
  },
  {
    question: 'Is FinalYearNG only for Nigerian students?',
    answer:
      'It is built around Nigerian university project workflows, including the five-chapter format and local university and department lists, but any undergraduate can use it for topic planning, chapter drafting and research support.',
  },
  {
    question: 'Can I go straight to the AI chat?',
    answer:
      'Yes. Use Try FinalYearNG or open the AI chat from the product menu. You will be asked to sign in before your first message is sent.',
  },
  {
    question: 'Does the AI replace my supervisor?',
    answer:
      'No. FinalYearNG helps you draft, organise and iterate faster. Always align the output with your supervisor and departmental guidelines.',
  },
  {
    question: 'Can I export my chapters?',
    answer:
      'Yes. Drafts and saved content can be exported as DOCX or PDF directly from your workspace.',
  },
  {
    question: 'Will this match my department’s exact format?',
    answer:
      'The assistant follows the common five-chapter structure and APA referencing. Preliminary pages, heading styles and any local rules still need to be checked against your department’s handbook.',
  },
  {
    question: 'What if my university is not on the list?',
    answer:
      'You can still use the chat and drafting tools. The university list is there so sign-up can store your faculty and department when we already have them.',
  },
  {
    question: 'Can I submit the draft unchanged?',
    answer:
      'You should not. Read every section, replace anything you cannot explain, cite only sources you have read, and use your own results. See the academic integrity page.',
  },
];

export const faqPageSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${SITE_URL}/faq#faq`,
  url: `${SITE_URL}/faq`,
  mainEntity: faqEntities(FAQ_PAGE_ITEMS),
});
