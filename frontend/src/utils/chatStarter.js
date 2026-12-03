const KEY = 'finalyearng-chat-starter';

export const saveChatStarter = (message) => {
  sessionStorage.setItem(KEY, message);
};

export const readChatStarter = () => sessionStorage.getItem(KEY) || '';

export const clearChatStarter = () => {
  sessionStorage.removeItem(KEY);
};

export const openChatWithPrompt = (navigate, message, isAuthenticated) => {
  const text = String(message || '').trim();
  if (!text) return;
  saveChatStarter(text);
  if (isAuthenticated) {
    navigate('/chat', { state: { starterPrompt: text } });
    return;
  }
  navigate('/signin', { state: { from: '/chat' } });
};
