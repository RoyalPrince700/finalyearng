export const noteQuestionnaireFromChapter = (data) => {
  if (Number(data?.chapterNumber) !== 3 || !data?.questionnaire?.synced) return;
  window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
};

export const continuationFromContent = (content) => {
  const match = String(content || '').match(/click 'Proceed with Chapter ([1-5])' to continue\.\s*$/);
  if (!match) return null;
  const nextChapter = Number(match[1]);
  return {
    nextChapter,
    continuationLabel: `Proceed with Chapter ${nextChapter}`,
  };
};

export const withChapterAction = (message, data) => {
  const fromApi = data?.nextChapter
    ? {
        nextChapter: Number(data.nextChapter),
        continuationLabel: data.continuationLabel || `Proceed with Chapter ${data.nextChapter}`,
        chapterNumber: data.chapterNumber,
      }
    : continuationFromContent(message?.content);

  const alignmentActions = Array.isArray(data?.alignmentActions) ? data.alignmentActions : message?.alignmentActions;
  const alignmentPrompt = Boolean(data?.alignmentPrompt || message?.alignmentPrompt || alignmentActions?.length);

  let next = message;
  if (fromApi?.nextChapter) {
    next = { ...next, ...fromApi };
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
  };
  return withChapterAction(mapped, mapped);
};

export const assistantMetadata = (data) => {
  if (!data?.chapterNumber && !data?.nextChapter && !data?.alignmentPrompt) return undefined;
  const metadata = { messageType: 'chapter_help' };
  if (data.chapterNumber) metadata.chapterNumber = data.chapterNumber;
  if (data.nextChapter) {
    metadata.nextChapter = data.nextChapter;
    metadata.continuationLabel = data.continuationLabel || `Proceed with Chapter ${data.nextChapter}`;
  }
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
