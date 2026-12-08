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
    >
      <SignInForm redirectTo={redirectTo} />
    </AuthPage>
  );
};

export default Login;
