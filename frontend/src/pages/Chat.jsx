import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ChatUI from '../components/ChatUI';
import { conversationAPI, projectAPI, aiAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { needsEmailConfirmation } from '../utils/profile';
import { assistantMetadata, mapStoredMessage, noteQuestionnaireFromChapter, toChatMessages, withChapterAction } from '../utils/chapterFlow';
import { readQuotaError } from '../utils/aiQuota';
import { buildConversationTitle, isLegacyAutoTitle } from '../utils/conversationTitle';

const Chat = () => {
  const [currentConversation, setCurrentConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [projectId, setProjectId] = useState(null);
  const [projectName, setProjectName] = useState('');
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    if (needsEmailConfirmation(user)) return undefined;

    loadDefaultProject();
    
    // Listen for conversation selection events from ConversationSidebar
    const handleConversationSelected = (event) => {
      loadConversation(event.detail.conversationId);
    };

    const handleNewConversation = (event) => {
      loadConversation(event.detail.conversationId);
    };

    window.addEventListener('conversationSelected', handleConversationSelected);
    window.addEventListener('newConversation', handleNewConversation);

    return () => {
      window.removeEventListener('conversationSelected', handleConversationSelected);
      window.removeEventListener('newConversation', handleNewConversation);
    };
  }, [user]);

  const loadDefaultProject = async () => {
    try {
      const response = await projectAPI.getProjects();
      const projects = response.data.data || [];
      if (projects.length > 0) {
        setProjectId(projects[0]._id);
        setProjectName(projects[0].topic || projects[0].title || '');
      }
    } catch (error) {
      console.error('Failed to load default project for chat:', error);
    }
  };

  // Load a specific conversation when navigated to with state
  useEffect(() => {
    if (needsEmailConfirmation(user)) return;

    const conversationId = location.state?.conversationId;
    if (conversationId) {
      loadConversation(conversationId);
      // Clear state so we don't reload on every render
      window.history.replaceState({}, document.title);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const loadConversation = async (conversationId) => {
    if (!conversationId) {
      setCurrentConversation(null);
      setMessages([]);
      return;
    }

    try {
      setLoading(true);
      const response = await conversationAPI.getConversation(conversationId);
      const conversation = response.data.data;
      const firstUserMessage = (conversation.messages || []).find((msg) => msg.role === 'user');

      // Repair titles saved as a raw first message (e.g. "draft chapter 1").
      if (firstUserMessage && isLegacyAutoTitle(conversation.title, firstUserMessage.content)) {
        const nextTitle = buildConversationTitle({
          message: firstUserMessage.content,
          topic: conversation.project?.topic || conversation.project?.title || projectName,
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
    } catch (error) {
      console.error('Failed to load conversation:', error);
      setCurrentConversation(null);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (message) => {
    if (!message || !message.trim()) return;
    if (needsEmailConfirmation(user)) return { cancelled: true };

    if (!currentConversation) {
      // Create a new conversation if none exists yet
      try {
        const response = await conversationAPI.createConversation({
          title: buildConversationTitle({ message, topic: projectName }),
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

        return getAIResponse(newConversation.id, message, initialMessages);
      } catch (error) {
        console.error('Failed to create conversation:', error);
        const quotaError = readQuotaError(error);
        if (quotaError) return { quotaError };
      }
    } else {
      // Add message to existing conversation
      try {
        const userMessage = {
          role: 'user',
          content: message,
          timestamp: new Date().toISOString(),
        };

        const conversationId = currentConversation._id || currentConversation.id;

        await conversationAPI.addMessage(conversationId, {
          role: 'user',
          content: message,
        });

        const updatedMessages = [...messages, userMessage];
        setMessages(updatedMessages);

        return getAIResponse(conversationId, message, updatedMessages);
      } catch (error) {
        console.error('Failed to send message:', error);
        const quotaError = readQuotaError(error);
        if (quotaError) return { quotaError };
      }
    }
    return undefined;
  };

  const getAIResponse = async (conversationId, userMessage, historyMessages = []) => {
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

      const assistantMessage = withChapterAction({
        role: 'assistant',
        content: aiMessage,
        timestamp: new Date().toISOString(),
        questionnaire: data?.questionnaire?.questions?.length ? data.questionnaire : undefined,
      }, data);

      // Update state with the assistant message. 
      // Important: we use the functional update to ensure we don't miss the user message 
      // that was added just before calling getAIResponse.
      setMessages((prev) => [...prev, assistantMessage]);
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
    <div className="h-full">
      <ChatUI
        projectId={projectId}
        projectName={projectName}
        initialMessages={messages}
        onMessagesChange={handleMessagesChange}
        onSendMessage={handleSendMessage}
        headerTitle="AI Assistant"
        headerSubtitle="FinalYearNG AI - Your project writing companion"
        showHeader={true}
        variant="hero"
      />
    </div>
  );
};

export default Chat;
