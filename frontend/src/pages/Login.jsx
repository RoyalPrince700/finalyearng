import { useLocation } from 'react-router-dom';
import { AuthPage } from '../components/AuthPage';
import SignInForm from '../components/SignInForm';

const Login = () => {
  const location = useLocation();
  const redirectTo = location.state?.from || '/chat';

  return (
    <AuthPage
      eyebrow="Account"
      title="Sign in to continue your project."
      description="Conversations, chapter drafts and saved content stay with this account."
      points={[
        { title: 'Pick up the last conversation', copy: 'Your project context carries across chats, so you can continue from the last session.' },
        { title: 'Open saved drafts', copy: 'Outlines, paragraphs and references you pinned are waiting in your library.' },
        { title: 'Export when you are ready', copy: 'Download formatted DOCX or PDF drafts for supervisor review.' },
      ]}
    >
      <SignInForm redirectTo={redirectTo} />
    </AuthPage>
  );
};

export default Login;
