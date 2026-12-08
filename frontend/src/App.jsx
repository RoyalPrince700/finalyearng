import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AppShell from './components/AppShell';
import Seo from './components/Seo';
import ConfirmEmailModal from './components/ConfirmEmailModal';
import FynHelper from './components/FynHelper';
import {
  readConfirmationParams,
  trackSignupConversion,
  withoutConfirmationParams,
} from './utils/tracking';

const AuthenticatedLayout = lazy(() => import('./components/AuthenticatedLayout'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const ConfirmEmail = lazy(() => import('./pages/ConfirmEmail'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Universities = lazy(() => import('./pages/Universities'));
const UniversityDetail = lazy(() => import('./pages/UniversityDetail'));
const BrowseTopics = lazy(() => import('./pages/BrowseTopics'));
const GeneratedTopics = lazy(() => import('./pages/GeneratedTopics'));
const Faq = lazy(() => import('./pages/Faq'));
const PromptExamples = lazy(() => import('./pages/PromptExamples'));
const Features = lazy(() => import('./pages/Features'));
const UseCasesPage = lazy(() => import('./pages/UseCases'));
const BlogPage = lazy(() => import('./pages/Blog'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const TopicGenerator = lazy(() => import('./pages/TopicGenerator'));
const ProjectEditor = lazy(() => import('./pages/ProjectEditor'));
const PublicSurvey = lazy(() => import('./pages/PublicSurvey'));
const Questionnaire = lazy(() => import('./pages/Questionnaire'));
const Chat = lazy(() => import('./pages/Chat'));
const EditProject = lazy(() => import('./pages/EditProject'));
const SavedContent = lazy(() => import('./pages/SavedContent'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const Settings = lazy(() => import('./pages/Settings'));
const TopicOrDepartment = lazy(() => import('./routes/TopicOrDepartment'));
const LegacyTopicRedirect = lazy(() =>
  import('./pages/TopicDetail').then((m) => ({ default: m.LegacyTopicRedirect })),
);

const HowItWorks = lazy(() =>
  import('./pages/UseCases').then((m) => ({ default: m.HowItWorks })),
);
const AcademicIntegrity = lazy(() =>
  import('./pages/UseCases').then((m) => ({ default: m.AcademicIntegrity })),
);
const BlogPost = lazy(() =>
  import('./pages/Blog').then((m) => ({ default: m.BlogPost })),
);
const ProjectTopicsIndexRoute = lazy(() =>
  import('./routes/DeptQueryRoutes').then((m) => ({ default: m.ProjectTopicsIndexRoute })),
);
const BrowseTopicsIndexRoute = lazy(() =>
  import('./routes/DeptQueryRoutes').then((m) => ({ default: m.BrowseTopicsIndexRoute })),
);

const RouteFallback = () => {
  const { pathname } = useLocation();
  return <AppShell variant={pathname === '/' ? 'home' : 'route'} />;
};

/**
 * Fires the signup conversion when a redirect carries `email_confirmed=1`,
 * then strips the params so a refresh or a shared link cannot count twice.
 */
const SignupTracking = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // The confirmation page only counts once the token is verified, so it
    // fires the event itself and then redirects with the params.
    if (location.pathname === '/confirm-email') return;

    const confirmation = readConfirmationParams(location.search);
    if (!confirmation) return;

    trackSignupConversion({ method: confirmation.method });

    const { pathname, search, hash } = withoutConfirmationParams(location);
    navigate({ pathname, search, hash }, { replace: true });
  }, [location, navigate]);

  return null;
};

const PublicHomeRoute = ({ children }) => (
  <AuthenticatedLayout>{children}</AuthenticatedLayout>
);

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  return <AuthenticatedLayout>{children}</AuthenticatedLayout>;
};

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/signin" replace />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <SignupTracking />
        <Seo />
        <ConfirmEmailModal />
        <FynHelper />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/signin" element={<Login />} />
            <Route path="/signup" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/confirm-email" element={<ConfirmEmail />} />
            <Route path="/login" element={<Navigate to="/signin" replace />} />
            <Route path="/register" element={<Navigate to="/signup" replace />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/s/:slug" element={<PublicSurvey />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/universities" element={<Universities />} />
            <Route path="/universities/:slug" element={<UniversityDetail />} />
            <Route path="/project-topics" element={<ProjectTopicsIndexRoute />} />
            <Route path="/project-topics/:institutionSlug/:departmentSlug" element={<GeneratedTopics />} />
            <Route path="/project-topics/:slug" element={<TopicOrDepartment />} />
            <Route path="/final-year-project-topics" element={<BrowseTopicsIndexRoute />} />
            <Route path="/final-year-project-topics/field/:fieldSlug" element={<BrowseTopics />} />
            <Route path="/final-year-project-topics/:slug" element={<LegacyTopicRedirect />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/prompt-examples" element={<PromptExamples />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/academic-integrity" element={<AcademicIntegrity />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/features" element={<Features />} />
            <Route path="/features/:slug" element={<Features />} />
            <Route path="/use-cases/:slug" element={<UseCasesPage />} />
            <Route path="/project-topic-generator" element={<Navigate to="/final-year-project-topics" replace />} />

            <Route path="/" element={<Home />} />
            <Route
              path="/chat"
              element={
                <PublicHomeRoute>
                  <Dashboard />
                </PublicHomeRoute>
              }
            />

            <Route
              path="/dashboard"
              element={
                <PublicHomeRoute>
                  <Dashboard />
                </PublicHomeRoute>
              }
            />
            <Route
              path="/topics"
              element={
                <ProtectedRoute>
                  <TopicGenerator />
                </ProtectedRoute>
              }
            />
            <Route
              path="/project/:id"
              element={
                <ProtectedRoute>
                  <ProjectEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/conversations"
              element={
                <ProtectedRoute>
                  <Chat />
                </ProtectedRoute>
              }
            />
            <Route
              path="/saved-content"
              element={
                <ProtectedRoute>
                  <SavedContent />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-project"
              element={
                <ProtectedRoute>
                  <EditProject />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-project/chapter"
              element={
                <ProtectedRoute>
                  <EditProject />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-project/chapter/:chapterNumber"
              element={
                <ProtectedRoute>
                  <EditProject />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-project/preliminary"
              element={
                <ProtectedRoute>
                  <EditProject />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-project/preliminary/:pageKey"
              element={
                <ProtectedRoute>
                  <EditProject />
                </ProtectedRoute>
              }
            />
            <Route
              path="/questionnaire"
              element={
                <ProtectedRoute>
                  <Questionnaire />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;
