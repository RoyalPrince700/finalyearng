import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ChatUI from '../components/ChatUI';
import { conversationAPI, aiAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useSignInPrompt } from '../context/SignInPromptContext';
import { clearChatStarter, readChatStarter, saveChatStarter } from '../utils/chatStarter';

const starterJobs = new Map();
let pendingStarter = '';

const runStarterChat = (message) => {
  const existing = starterJobs.get(message);
  if (existing) return existing;

  const job = (async () => {
    const response = await conversationAPI.createConversation({
      title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
      type: 'general',
      initialMessage: { role: 'user', content: message },
    });
    const created = response.data.data;
    const conversation = { ...created, _id: created._id || created.id };
    window.dispatchEvent(new CustomEvent('conversationListRefresh'));

    const userMessage = { role: 'user', content: message, timestamp: new Date().toISOString() };
    let aiText = 'Sorry, I encountered an error. Please try again.';
    let isError = true;
    try {
      const aiResponse = await aiAPI.chat({ messages: [{ role: 'user', content: message }] });
      if (aiResponse.data?.data?.response) {
        aiText = aiResponse.data.data.response;
        isError = false;
      }
    } catch (error) {
      console.error('Failed to get AI response:', error);
    }

    try {
      await conversationAPI.addMessage(conversation._id || conversation.id, {
        role: 'assistant',
        content: aiText,
      });
    } catch (error) {
      console.error('Failed to save AI response:', error);
    }

    return {
      conversation,
      messages: [
        userMessage,
        { role: 'assistant', content: aiText, timestamp: new Date().toISOString(), isError },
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
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { openSignIn } = useSignInPrompt();
  const [loading, setLoading] = useState(() => Boolean((location.state?.starterPrompt || readChatStarter() || '').trim()));

  useEffect(() => {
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
              content: 'Sorry, I encountered an error. Please try again.',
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

          setCurrentConversation(conversation);
          setMessages(
            (conversation.messages || []).map((msg) => ({
              role: msg.role,
              content: msg.content,
              timestamp: msg.timestamp,
              isError: msg.isError,
            }))
          );
        }
      } catch (error) {
        console.error('Failed to initialise dashboard conversation:', error);
      } finally {
        setLoading(false);
      }
    };

    initLastConversation();
  }, [location.state, isAuthenticated, openSignIn]);

  const handleSendMessage = async (message) => {
    if (!message || !message.trim()) return;

    if (!isAuthenticated) {
      openSignIn();
      return { cancelled: true };
    }

    if (!currentConversation) {
      // Create a new conversation if none exists yet
      try {
        const response = await conversationAPI.createConversation({
          title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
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

        // Get AI response and append to conversation
        await getAIResponse(newConversation.id, message);
      } catch (error) {
        console.error('Failed to create conversation:', error);
      }
    } else {
      // Add message to existing conversation
      try {
        const conversationId = currentConversation._id || currentConversation.id;

        await conversationAPI.addMessage(conversationId, {
          role: 'user',
          content: message,
        });

        setMessages((prev) => [
          ...prev,
          {
            role: 'user',
            content: message,
            timestamp: new Date().toISOString(),
          },
        ]);

        // Get AI response and append
        await getAIResponse(conversationId, message);
      } catch (error) {
        console.error('Failed to send message:', error);
      }
    }
  };

  const getAIResponse = async (conversationId, userMessage) => {
    try {
      // Use backend AI chat endpoint via axios client (respects VITE_API_URL)
      const response = await aiAPI.chat({
        messages: [{ role: 'user', content: userMessage }],
      });

      const aiMessage = response.data?.data?.response;
      if (!aiMessage) return;

      // Persist AI response on the conversation
      await conversationAPI.addMessage(conversationId, {
        role: 'assistant',
        content: aiMessage,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: aiMessage,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error('Failed to get AI response:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date().toISOString(),
          isError: true,
        },
      ]);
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
