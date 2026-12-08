export const noteQuestionnaireFromChapter = (data) => {
  if (Number(data?.chapterNumber) !== 3 || !data?.questionnaire?.synced) return;
  window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
};

const chapterContinuation = (content) => {
  const match = String(content || '').match(/click 'Proceed with Chapter ([1-5])' to continue\.\s*$/);
  if (!match) return null;
  const nextChapter = Number(match[1]);
  return {
    nextChapter,
    continuationLabel: `Proceed with Chapter ${nextChapter}`,
  };
};

const preliminaryContinuation = (content) => {
  const match = String(content || '').match(/click 'Proceed to ([A-Za-z][A-Za-z ]{1,40})' to continue\.\s*$/);
  if (!match) return null;
  const label = match[1].trim();
  return {
    nextPreliminary: label.toLowerCase().replace(/\s+/g, '-'),
    continuationLabel: `Proceed to ${label}`,
  };
};

export const continuationFromContent = (content) =>
  chapterContinuation(content) || preliminaryContinuation(content);

const preliminaryMeta = (data, message) => {
  const source = data?.preliminaryPage ? data : message;
  if (!source?.preliminaryPage) return {};
  return {
    preliminaryPage: source.preliminaryPage,
    preliminaryLabel: source.preliminaryLabel || '',
    ...(source.preliminaryProgress ? { preliminaryProgress: source.preliminaryProgress } : {}),
  };
};

export const withChapterAction = (message, data) => {
  const fallback = continuationFromContent(message?.content);

  let next = message;
  if (data?.nextChapter) {
    next = {
      ...next,
      nextChapter: Number(data.nextChapter),
      continuationLabel: data.continuationLabel || `Proceed with Chapter ${data.nextChapter}`,
      chapterNumber: data.chapterNumber ?? next.chapterNumber,
    };
  } else if (data?.nextPreliminary) {
    next = {
      ...next,
      nextPreliminary: String(data.nextPreliminary),
      continuationLabel: data.continuationLabel || 'Proceed to the next preliminary page',
      ...preliminaryMeta(data, message),
    };
  } else if (fallback?.nextChapter) {
    next = { ...next, ...fallback };
  } else if (fallback?.nextPreliminary) {
    next = { ...next, ...fallback };
  } else {
    next = { ...next, ...preliminaryMeta(data, message) };
  }

  const alignmentActions = Array.isArray(data?.alignmentActions) ? data.alignmentActions : message?.alignmentActions;
  const alignmentPrompt = Boolean(data?.alignmentPrompt || message?.alignmentPrompt || alignmentActions?.length);

  if (data?.preliminaryProgress) {
    next = { ...next, preliminaryProgress: data.preliminaryProgress };
  }

  if (alignmentPrompt) {
    next = {
      ...next,
      alignmentPrompt: true,
      alignmentActions: alignmentActions || [
        { label: 'Follow topic setting', value: 'follow topic' },
        { label: 'Use department setting', value: 'use department' },
      ],
    };
  }
  return next;
};

export const mapStoredMessage = (message) => {
  const metadata = message?.metadata || {};
  const mapped = {
    role: message.role,
    content: message.content,
    timestamp: message.timestamp,
    isError: message.isError,
    chapterNumber: metadata.chapterNumber || message.chapterNumber,
    nextChapter: metadata.nextChapter || message.nextChapter,
    continuationLabel: metadata.continuationLabel || message.continuationLabel,
    alignmentPrompt: metadata.alignmentPrompt || message.alignmentPrompt,
    alignmentActions: metadata.alignmentActions || message.alignmentActions,
    questionnaire: metadata.questionnaire || message.questionnaire,
    preliminaryPage: metadata.preliminaryPage || message.preliminaryPage,
    preliminaryLabel: metadata.preliminaryLabel || message.preliminaryLabel,
    nextPreliminary: metadata.nextPreliminary || message.nextPreliminary,
    preliminaryProgress: metadata.preliminaryProgress || message.preliminaryProgress,
  };
  return withChapterAction(mapped, mapped);
};

export const assistantMetadata = (data) => {
  const hasPreliminary = Boolean(data?.preliminaryPage || data?.nextPreliminary);
  if (!data?.chapterNumber && !data?.nextChapter && !data?.alignmentPrompt && !hasPreliminary) return undefined;
  const metadata = { messageType: hasPreliminary ? 'preliminary_help' : 'chapter_help' };
  if (data.chapterNumber) metadata.chapterNumber = data.chapterNumber;
  if (data.nextChapter) {
    metadata.nextChapter = data.nextChapter;
    metadata.continuationLabel = data.continuationLabel || `Proceed with Chapter ${data.nextChapter}`;
  }
  if (data.preliminaryPage) metadata.preliminaryPage = data.preliminaryPage;
  if (data.nextPreliminary) {
    metadata.nextPreliminary = data.nextPreliminary;
    metadata.continuationLabel = data.continuationLabel || 'Proceed to the next preliminary page';
  }
  if (data.preliminaryProgress) metadata.preliminaryProgress = data.preliminaryProgress;
  if (data.alignmentPrompt) {
    metadata.alignmentPrompt = true;
    metadata.alignmentActions = data.alignmentActions || [
      { label: 'Follow topic setting', value: 'follow topic' },
      { label: 'Use department setting', value: 'use department' },
    ];
  }
  if (data.questionnaire?.questions?.length) {
    metadata.questionnaire = data.questionnaire;
  }
  return metadata;
};

const isStoredChapter = (content) => {
  const text = String(content || '');
  if (/click 'Proceed with Chapter [1-5]' to continue\./.test(text)) return true;
  return text.length > 900 && /\breferences\b/i.test(text);
};

/** Send the latest request. Once a chapter draft is in the thread, do not upload it again. */
export const toChatMessages = (messages) => {
  const usable = (messages || []).filter(
    (message) => message && (message.role === 'user' || message.role === 'assistant') && message.content
  );
  const hasChapter = usable.some((message) => message.role === 'assistant' && isStoredChapter(message.content));
  if (hasChapter) {
    const latestUser = [...usable].reverse().find((message) => message.role === 'user');
    return latestUser ? [{ role: 'user', content: String(latestUser.content).slice(0, 500) }] : [];
  }

  return usable.slice(-4).map((message) => ({
    role: message.role,
    content: String(message.content).slice(0, 500),
  }));
};
