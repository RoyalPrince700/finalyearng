import { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../api/api';
import SaveContentModal from './SaveContentModal';
import { handleDownloadDocx, handleDownloadPdf } from '../utils/downloadUtils';
import { LuArrowUp } from 'react-icons/lu';
import { useTypewriterCycle } from '../hooks/useTypewriterCycle';
import { CHAT_PROMPT_EXAMPLES } from '../constants/chatPromptExamples';
import { BrandMark } from './brand/Logo';

const ChatUI = ({
  projectId,
  projectContent,
  chapterNumber = 0,
  initialMessages,
  onContentUpdate,
  onMessagesChange,
  onSendMessage,
  customChatHandler,
  placeholder = 'Ask anything',
  promptExamples = CHAT_PROMPT_EXAMPLES,
  showHeader = true,
  headerTitle = "AI Assistant",
  headerSubtitle = null,
  resetTrigger = 0
}) => {
  const [messages, setMessages] = useState(initialMessages || []);
  const [inputMessage, setInputMessage] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [contentToSave, setContentToSave] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    // Seed messages when a new conversation (e.g., different chapter) is opened.
    // Only run when a real initialMessages array is provided.
    if (!initialMessages || !Array.isArray(initialMessages)) {
      return;
    }

    setMessages(initialMessages);
    setHasError(initialMessages.some((m) => m.isError));
  }, [initialMessages]);

  // Reset chat when resetTrigger changes
  useEffect(() => {
    if (resetTrigger > 0) {
      setMessages(initialMessages || []);
      setHasError(false);
      setInputMessage('');
      if (typeof onMessagesChange === 'function') {
        onMessagesChange(initialMessages || []);
      }
    }
  }, [resetTrigger, initialMessages, onMessagesChange]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setHasError(false);

    try {
      // Use custom onSendMessage handler if provided (for conversation management)
      if (onSendMessage) {
        await onSendMessage(inputMessage);
      } else {
        let aiResponse;

        // Use custom handler if provided, otherwise use default chat API
        if (customChatHandler) {
          aiResponse = await customChatHandler([...messages, userMessage]);
        } else {
          const response = await aiAPI.chat({
            messages: [...messages, userMessage],
            context: projectContent,
            projectId,
            chapterNumber
          });
          aiResponse = response.data.data.response;
        }

        const aiMessage = {
          role: 'assistant',
          content: aiResponse,
          timestamp: new Date()
        };

        const updatedMessages = [...messages, userMessage, aiMessage];
        setMessages(updatedMessages);

        if (typeof onMessagesChange === 'function') {
          onMessagesChange(updatedMessages);
        }
      }

      // If the response contains content suggestions, we may want to expose an
      // "Apply to editor" affordance via message metadata.
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
        isError: true
      };
      const updatedMessages = [...messages, userMessage, errorMessage];
      setMessages(updatedMessages);
      if (typeof onMessagesChange === 'function') {
        onMessagesChange(updatedMessages);
      }
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setHasError(false);
    if (typeof onMessagesChange === 'function') {
      onMessagesChange([]);
    }
  };

  const isSuggestionMessage = (content) => {
    if (!content) return false;
    const lowered = content.toLowerCase();
    return (
      lowered.includes('revised version') ||
      lowered.includes('suggested content') ||
      lowered.startsWith('revised text:') ||
      lowered.startsWith('here is a revised') ||
      lowered.startsWith('here is the improved') ||
      lowered.startsWith('updated version:')
    );
  };

  const handleApplySuggestion = (messageContent) => {
    if (typeof onContentUpdate === 'function') {
      onContentUpdate(messageContent);
    }
  };

  const formatTimestamp = (timestamp) => {
    try {
      return new Date(timestamp).toLocaleTimeString();
    } catch {
      return '';
    }
  };

  const handleOpenSaveModal = (content) => {
    setContentToSave(content);
    setIsSaveModalOpen(true);
  };

  const isEmptyChat = messages.length === 0;
  const showTypewriterPrompt =
    isEmptyChat && !inputFocused && !inputMessage.trim();
  const typewriterText = useTypewriterCycle(promptExamples, showTypewriterPrompt);
  const inputPlaceholder = isEmptyChat && showTypewriterPrompt ? ' ' : placeholder;

  const messageInputForm = (
    <form onSubmit={handleSendMessage} className="flex gap-2 w-full">
      <input
        type="text"
        value={inputMessage}
        onChange={(e) => setInputMessage(e.target.value)}
        onFocus={() => setInputFocused(true)}
        onBlur={() => setInputFocused(false)}
        placeholder={inputPlaceholder}
        aria-label="Message AI assistant"
        className="flex-1 input shadow-sm"
        disabled={isLoading}
      />
      <button
        type="submit"
        aria-label="Send message"
        className="btn btn-primary shrink-0 h-11 w-11 rounded-full p-0"
        disabled={!inputMessage.trim() || isLoading}
      >
        <LuArrowUp className="h-5 w-5 stroke-[2.25px]" aria-hidden="true" />
      </button>
    </form>
  );

  return (
    <div className="flex flex-col h-full bg-white dark:bg-neutral-950">
      {isEmptyChat ? (
        <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-10">
          <div className="w-full max-w-2xl">
            <BrandMark size={44} className="mx-auto mb-6 text-neutral-900 dark:text-white" title="FinalYearNG" />
            <p
              className={`mb-8 min-h-[2rem] text-center text-xl sm:text-2xl font-medium tracking-tight text-neutral-700 dark:text-neutral-300 transition-opacity duration-300 ease-out ${
                showTypewriterPrompt ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
              aria-live="polite"
            >
              <span>{typewriterText}</span>
              <span
                className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] rounded-full bg-neutral-600 dark:bg-neutral-400 motion-safe:animate-pulse"
                aria-hidden="true"
              />
            </p>
            <div className="w-full">{messageInputForm}</div>
          </div>
        </div>
      ) : (
        <>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto overscroll-y-contain px-4 sm:px-6 lg:px-8 py-6 space-y-6 bg-white dark:bg-neutral-950 min-h-0">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div className="w-full max-w-3xl flex">
                {message.role === 'assistant' && (
                  <span
                    className="mr-3 mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white"
                    aria-hidden="true"
                  >
                    <BrandMark size={15} />
                  </span>
                )}
                <div
                  className={`message-bubble ${
                    message.role === 'user'
                      ? 'message-user'
                      : message.isError
                      ? 'message-error'
                      : 'message-assistant'
                  } flex-1`}
                >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                <div className="mt-1 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                  <span>{formatTimestamp(message.timestamp)}</span>
                  {message.role === 'assistant' && !message.isError && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
                        onClick={() => handleDownloadDocx(message.content, 'finalyearng-response')}
                      >
                        DOCX
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
                        onClick={() => handleDownloadPdf(message.content, 'finalyearng-response')}
                      >
                        PDF
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
                        onClick={() => handleOpenSaveModal(message.content)}
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>
                {message.role === 'assistant' &&
                  !message.isError &&
                  isSuggestionMessage(message.content) &&
                  typeof onContentUpdate === 'function' && (
                    <div className="mt-2">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleApplySuggestion(message.content)}
                      >
                        Apply to editor
                      </button>
                    </div>
                  )}
                </div>
                {message.role === 'user' && (
                  <div className="shrink-0 w-8 h-8 rounded-full bg-primary-900 dark:bg-neutral-100 flex items-center justify-center text-xs font-semibold text-white dark:text-neutral-900 ml-3 mt-1">
                    U
                  </div>
                )}
              </div>
            </div>
          ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="w-full max-w-3xl flex">
              <div className="message-bubble message-assistant flex-1">
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce"
                    style={{ animationDelay: '0.1s' }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce"
                    style={{ animationDelay: '0.2s' }}
                  ></div>
                </div>
                <span className="text-sm text-neutral-600 dark:text-neutral-400">AI is thinking...</span>
              </div>
            </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="shrink-0 border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {messageInputForm}
        </div>
      </div>
        </>
      )}

      <SaveContentModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        projectId={projectId}
        contentToSave={contentToSave}
      />
    </div>
  );
};

export default ChatUI;
