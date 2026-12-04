import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { getTopicByPath } from './constants/projectTopics';

// Layout Components
import AuthenticatedLayout from './components/AuthenticatedLayout';

// Page Components
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ConfirmEmail from './pages/ConfirmEmail';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Universities from './pages/Universities';
import UniversityDetail from './pages/UniversityDetail';
import BrowseTopics from './pages/BrowseTopics';
import DepartmentTopics, { DepartmentIndex } from './pages/DepartmentTopics';
import TopicDetail, { LegacyTopicRedirect } from './pages/TopicDetail';
import Faq from './pages/Faq';
import PromptExamples from './pages/PromptExamples';
import Features from './pages/Features';
import UseCases, { AcademicIntegrity, HowItWorks } from './pages/UseCases';
import Blog, { BlogPost } from './pages/Blog';
import Dashboard from './pages/Dashboard';
import TopicGenerator from './pages/TopicGenerator';
import ProjectEditor from './pages/ProjectEditor';
import Chat from './pages/Chat';
import SavedContent from './pages/SavedContent';
import AdminDashboard from './pages/AdminDashboard';
import Settings from './pages/Settings';
import Seo from './components/Seo';

// Home chat is public; other app pages require sign-in
const PublicHomeRoute = ({ children }) => (
  <AuthenticatedLayout>{children}</AuthenticatedLayout>
);

// Protected Route Component with ChatGPT-style layout
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  return <AuthenticatedLayout>{children}</AuthenticatedLayout>;
};

// Admin Route Component (No AuthenticatedLayout)
const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/signin" replace />;
  }
  return children;
};

const TopicOrDepartment = () => {
  const { slug } = useParams();
  if (getTopicByPath(slug)) return <TopicDetail />;
  return <DepartmentTopics />;
};


function App() {
  return (
    <AuthProvider>
      <Router>
        <Seo />
        <Routes>
          {/* Public Routes */}
          <Route path="/signin" element={<Login />} />
          <Route path="/signup" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/confirm-email" element={<ConfirmEmail />} />
          <Route path="/login" element={<Navigate to="/signin" replace />} />
          <Route path="/register" element={<Navigate to="/signup" replace />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/universities" element={<Universities />} />
          <Route path="/universities/:slug" element={<UniversityDetail />} />
          <Route path="/project-topics" element={<DepartmentIndex />} />
          <Route path="/project-topics/:slug" element={<TopicOrDepartment />} />
          <Route path="/final-year-project-topics" element={<BrowseTopics />} />
          <Route path="/final-year-project-topics/field/:fieldSlug" element={<BrowseTopics />} />
          <Route path="/final-year-project-topics/:slug" element={<LegacyTopicRedirect />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/prompt-examples" element={<PromptExamples />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/academic-integrity" element={<AcademicIntegrity />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/features" element={<Features />} />
          <Route path="/features/:slug" element={<Features />} />
          <Route path="/use-cases/:slug" element={<UseCases />} />

          {/* Public landing page */}
          <Route path="/" element={<Home />} />
          <Route
            path="/chat"
            element={
              <PublicHomeRoute>
                <Dashboard />
              </PublicHomeRoute>
            }
          />

          {/* Protected Routes (use sidebar + navbar layout) */}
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
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* Admin Route */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
