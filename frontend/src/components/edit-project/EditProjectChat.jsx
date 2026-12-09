import ChatUI from '../ChatUI';
import {
  chapterChips,
  chapterExample,
  chapterPromptExamples,
  preliminaryChips,
  preliminaryPromptExamples,
} from '../../constants/editProject';
import EditorToolbar from './EditorToolbar';

/**
 * The chat under the document card. A chapter page only ever sees its own
 * thread, and a preliminary page only ever sees its own thread.
 *
 * The document actions (upload, import the whole project, download) sit inside
 * the composer, replacing the "New project" button: they act on the project
 * already open here.
 */
const EditProjectChat = ({
  isPreliminaryRoute,
  projectId,
  projectName,
  activeChapter,
  activePageKey,
  activeMessages,
  activePageMessages,
  activeChapterTitle,
  activePageLabel,
  onChapterMessagesChange,
  onPageMessagesChange,
  handleEditChat,
  handlePreliminaryChat,
  exportContentForMessage,
  exportPageContent,
  downloadPreliminaryPages,
  readingFile,
  savingChapter,
  savingPage,
  draftText,
  canImport,
  fileInputRef,
  onFilePick,
  onImportClick,
  onDownloadChapter,
  onDownloadPages,
}) => {
  const composerActions = (
    <EditorToolbar
      isPreliminaryRoute={isPreliminaryRoute}
      readingFile={readingFile}
      savingChapter={savingChapter}
      savingPage={savingPage}
      draftText={draftText}
      canImport={canImport}
      fileInputRef={fileInputRef}
      onFilePick={onFilePick}
      onImportClick={onImportClick}
      onDownloadChapter={onDownloadChapter}
      onDownloadPages={onDownloadPages}
    />
  );

  // Suggestions describe the document on screen: each chapter and each
  // preliminary page has its own set, so the chips never offer an action that
  // belongs to another chapter or page.
  const pageChips = preliminaryChips(activePageKey);
  const pageExamples = preliminaryPromptExamples(activePageKey);
  const chapterChipsForPage = chapterChips(activeChapter);
  const chapterExamplesForPage = chapterPromptExamples(activeChapter);

  return (
    <section className="relative flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="min-h-0 flex-1">
        {isPreliminaryRoute ? (
          <ChatUI
            key={`page-${activePageKey}`}
            projectId={projectId}
            projectName={projectName}
            chapterNumber={0}
            initialMessages={activePageMessages}
            onMessagesChange={onPageMessagesChange}
            customChatHandler={handlePreliminaryChat}
            downloadContentForMessage={exportPageContent}
            downloadPreliminaryPages={downloadPreliminaryPages}
            composerActions={composerActions}
            taskMode="edit"
            promptExamples={pageExamples}
            heroTitle=""
            heroChips={pageChips}
            placeholder={`Ask to regenerate the ${activePageLabel}, or edit the text above`}
            headerTitle={`Edit ${activePageLabel}`}
            headerSubtitle={`This page edits only the ${activePageLabel}. Edits save automatically; the DOCX download includes every saved preliminary page.`}
            preliminaryPageKey={activePageKey}
            showHeader
            variant="hero"
            compactHero
          />
        ) : (
          <ChatUI
            key={activeChapter}
            projectId={projectId}
            projectName={projectName}
            chapterNumber={activeChapter}
            initialMessages={activeMessages}
            onMessagesChange={onChapterMessagesChange}
            customChatHandler={handleEditChat}
            downloadContentForMessage={exportContentForMessage}
            downloadChapterNumber={activeChapter}
            composerActions={composerActions}
            taskMode="edit"
            promptExamples={chapterExamplesForPage}
            heroTitle=""
            heroChips={chapterChipsForPage}
            placeholder={`Ask to edit Chapter ${activeChapter}, e.g. ${chapterExample(activeChapter)}`}
            headerTitle={`Edit Chapter ${activeChapter}: ${activeChapterTitle}`}
            headerSubtitle={`This page edits only Chapter ${activeChapter}. Downloads here contain only this chapter.`}
            showHeader
            variant="hero"
            compactHero
          />
        )}
      </div>
    </section>
  );
};

export default EditProjectChat;
