import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import SignInModal from '../components/SignInModal';

const SignInPromptContext = createContext(null);

export const SignInPromptProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);

  const openSignIn = useCallback(() => setIsOpen(true), []);
  const closeSignIn = useCallback(() => setIsOpen(false), []);

  const value = useMemo(() => ({ openSignIn, closeSignIn }), [openSignIn, closeSignIn]);

  return (
    <SignInPromptContext.Provider value={value}>
      {children}
      <SignInModal isOpen={isOpen} onClose={closeSignIn} />
    </SignInPromptContext.Provider>
  );
};

export const useSignInPrompt = () => {
  const context = useContext(SignInPromptContext);
  if (!context) {
    throw new Error('useSignInPrompt must be used within a SignInPromptProvider');
  }
  return context;
};
