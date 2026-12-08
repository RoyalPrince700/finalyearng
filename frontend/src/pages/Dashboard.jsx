import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ChatUI from '../components/ChatUI';
import { conversationAPI, projectAPI, aiAPI } from '../api/api';
import { assistantMetadata, mapStoredMessage, noteQuestionnaireFromChapter, toChatMessages, withChapterAction } from '../utils/chapterFlow';
import { useAuth } from '../context/AuthContext';
import { useSignInPrompt } from '../context/SignInPromptContext';
import { clearChatStarter, readChatStarter, saveChatStarter } from '../utils/chatStarter';
import { needsEmailConfirmation } from '../utils/profile';
import { readQuotaError } from '../utils/aiQuota';
import { buildConversationTitle, isLegacyAutoTitle } from '../utils/conversationTitle';

const starterJobs = new Map();
let pendingStarter = '';

const runStarterChat = (message) => {
  const existing = starterJobs.get(message);
  if (existing) return existing;

  const job = (async () => {
    let projectId;
    let projectTopic = '';
    try {
      const projects = await projectAPI.getProjects();
      const project = projects.data?.data?.[0];
      projectId = project?._id;
      projectTopic = project?.topic || project?.title || '';
    } catch (error) {
      console.error('Failed to load project for starter chat:', error);
    }

    const response = await conversationAPI.createConversation({
      title: buildConversationTitle({ message, topic: projectTopic }),
      type: 'general',
      initialMessage: { role: 'user', content: message },
    });
    const created = response.data.data;
    const conversation = { ...created, _id: created._id || created.id };
    window.dispatchEvent(new CustomEvent('conversationListRefresh'));

    const userMessage = { role: 'user', content: message, timestamp: new Date().toISOString() };
    let aiText = 'Sorry, I encountered an error. Please try again.';
    let isError = true;
    let chapterData;
    try {
      const aiResponse = await aiAPI.chat({
        messages: [{ role: 'user', content: message }],
        projectId,
      });
      chapterData = aiResponse.data?.data;
      if (chapterData?.response) {
        aiText = chapterData.response;
        isError = false;
      }
    } catch (error) {
      console.error('Failed to get AI response:', error);
      aiText = error.response?.data?.message || aiText;
    }

    try {
      await conversationAPI.addMessage(conversation._id || conversation.id, {
        role: 'assistant',
        content: aiText,
        metadata: assistantMetadata(chapterData),
      });
    } catch (error) {
      console.error('Failed to save AI response:', error);
    }

    return {
      conversation,
      messages: [
        userMessage,
        withChapterAction({ role: 'assistant', content: aiText, timestamp: new Date().toISOString(), isError }, chapterData),
      ],
    };
  })();

  starterJobs.set(message, job);
  job.finally(() => {
    window.setTimeout(() => starterJobs.delete(message), 1500);
  });
  return job;
};

const Dashboard = () => {
  const [currentConversation, setCurrentConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [projectId, setProjectId] = useState(null);
  const [projectTopic, setProjectTopic] = useState('');
  const location = useLocation();
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const { openSignIn } = useSignInPrompt();
  const emailLocked = needsEmailConfirmation(user);
  const [loading, setLoading] = useState(() => Boolean((location.state?.starterPrompt || readChatStarter() || '').trim()));

  useEffect(() => {
    if (!isAuthenticated || emailLocked) return undefined;
    let ignore = false;
    projectAPI.getProjects()
      .then((response) => {
        if (ignore) return;
        const projects = response.data?.data || [];
        if (projects[0]?._id) setProjectId(projects[0]._id);
        setProjectTopic(projects[0]?.topic || projects[0]?.title || '');
      })
      .catch((error) => console.error('Failed to load project for chat:', error));
    return () => {
      ignore = true;
    };
  }, [isAuthenticated, emailLocked]);

  useEffect(() => {
    if (isAuthenticated && authLoading) {
      return undefined;
    }

    if (emailLocked) {
      setLoading(false);
      return undefined;
    }

    const fromNavigation = (location.state?.starterPrompt || readChatStarter() || '').trim();
    const starter = fromNavigation || (pendingStarter && starterJobs.has(pendingStarter) ? pendingStarter : '');

    if (starter) {
      if (!isAuthenticated) {
        saveChatStarter(starter);
        setLoading(false);
        openSignIn();
        return undefined;
      }

      if (!starterJobs.has(starter)) {
        pendingStarter = starter;
        clearChatStarter();
        const historyState = window.history.state || {};
        window.history.replaceState({ ...historyState, usr: null }, '');
      }

      let ignore = false;
      setLoading(true);
      setCurrentConversation(null);
      setMessages([]);
      runStarterChat(starter)
        .then((result) => {
          if (ignore || !result) return;
          setCurrentConversation(result.conversation);
          setMessages(result.messages);
        })
        .catch((error) => {
          console.error('Failed to start topic chat:', error);
          if (ignore) return;
          setMessages([
            {
              role: 'assistant',
              content: error.response?.data?.message || 'Sorry, I encountered an error. Please try again.',
              timestamp: new Date().toISOString(),
              isError: true,
            },
          ]);
        })
        .finally(() => {
          if (!ignore) setLoading(false);
        });

      return () => {
        ignore = true;
      };
    }

    if (location.state?.resetChat) {
      setCurrentConversation(null);
      setMessages([]);
      window.history.replaceState({}, document.title);
      return undefined;
    }

    if (!isAuthenticated) {
      return undefined;
    }

    const initLastConversation = async () => {
      try {
        setLoading(true);
        const response = await conversationAPI.getConversations({ limit: 1 });
        const conversations = response.data.data || [];

        if (conversations.length > 0) {
          const latest = conversations[0];
          const convoResponse = await conversationAPI.getConversation(latest._id);
          const conversation = convoResponse.data.data;
          const firstUserMessage = (conversation.messages || []).find((msg) => msg.role === 'user');

          // Repair titles saved as a raw first message (e.g. "draft chapter 1").
          if (firstUserMessage && isLegacyAutoTitle(conversation.title, firstUserMessage.content)) {
            const nextTitle = buildConversationTitle({
              message: firstUserMessage.content,
              topic: conversation.project?.topic || conversation.project?.title || '',
            });
            if (nextTitle && nextTitle !== conversation.title) {
              conversation.title = nextTitle;
              conversationAPI
                .updateConversation(conversation._id, { title: nextTitle })
                .then(() => window.dispatchEvent(new CustomEvent('conversationListRefresh')))
                .catch((error) => console.error('Failed to update conversation title:', error));
            }
          }

          setCurrentConversation(conversation);
          setMessages((conversation.messages || []).map(mapStoredMessage));
        }
      } catch (error) {
        console.error('Failed to initialise dashboard conversation:', error);
      } finally {
        setLoading(false);
      }
    };

    initLastConversation();
  }, [location.state, isAuthenticated, openSignIn, authLoading, emailLocked]);

  const handleSendMessage = async (message) => {
    if (!message || !message.trim()) return;

    if (!isAuthenticated) {
      openSignIn();
      return { cancelled: true };
    }

    if (needsEmailConfirmation(user)) {
      return { cancelled: true };
    }

    if (!currentConversation) {
      // Create a new conversation if none exists yet
      try {
        const response = await conversationAPI.createConversation({
          title: buildConversationTitle({ message, topic: projectTopic }),
          type: 'general',
          initialMessage: {
            role: 'user',
            content: message,
          },
        });

        const newConversation = response.data.data;
        const normalizedConversation = {
          ...newConversation,
          _id: newConversation._id || newConversation.id,
        };
        setCurrentConversation(normalizedConversation);
        window.dispatchEvent(new CustomEvent('conversationListRefresh'));

        // Seed local messages with the first user message
        const initialMessages = [
          {
            role: 'user',
            content: message,
            timestamp: new Date().toISOString(),
          },
        ];
        setMessages(initialMessages);

        return getAIResponse(newConversation.id, initialMessages);
      } catch (error) {
        console.error('Failed to create conversation:', error);
        const quotaError = readQuotaError(error);
        if (quotaError) return { quotaError };
      }
    } else {
      // Add message to existing conversation
      try {
        const conversationId = currentConversation._id || currentConversation.id;

        await conversationAPI.addMessage(conversationId, {
          role: 'user',
          content: message,
        });

        const history = [
          ...messages,
          {
            role: 'user',
            content: message,
            timestamp: new Date().toISOString(),
          },
        ];
        setMessages(history);

        return getAIResponse(conversationId, history);
      } catch (error) {
        console.error('Failed to send message:', error);
        const quotaError = readQuotaError(error);
        if (quotaError) return { quotaError };
      }
    }
    return undefined;
  };

  const getAIResponse = async (conversationId, historyMessages) => {
    try {
      const response = await aiAPI.chat({
        messages: toChatMessages(historyMessages),
        projectId,
      });

      const data = response.data?.data;
      const aiMessage = data?.response;
      if (!aiMessage) return undefined;
      noteQuestionnaireFromChapter(data);

      await conversationAPI.addMessage(conversationId, {
        role: 'assistant',
        content: aiMessage,
        metadata: assistantMetadata(data),
      });

      setMessages((prev) => [
        ...prev,
        withChapterAction({
          role: 'assistant',
          content: aiMessage,
          timestamp: new Date().toISOString(),
          questionnaire: data?.questionnaire?.questions?.length ? data.questionnaire : undefined,
        }, data),
      ]);
      return undefined;
    } catch (error) {
      console.error('Failed to get AI response:', error);
      const quotaError = readQuotaError(error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: quotaError?.message || error.response?.data?.message || 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date().toISOString(),
          isError: true,
        },
      ]);
      if (quotaError) return { quotaError };
      return undefined;
    }
  };

  const handleMessagesChange = (updatedMessages) => {
    setMessages(updatedMessages || []);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-neutral-950 dark:border-white"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 flex flex-col min-h-0">
        <ChatUI
          projectId={projectId}
          initialMessages={messages}
          onMessagesChange={handleMessagesChange}
          onSendMessage={handleSendMessage}
          headerTitle="AI Assistant"
          headerSubtitle="FinalYearNG AI - Your project writing companion"
          showHeader={true}
          variant="hero"
        />
      </div>
    </div>
  );
};

export default Dashboard;
