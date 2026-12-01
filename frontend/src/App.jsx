import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Layout Components
import AuthenticatedLayout from './components/AuthenticatedLayout';

// Page Components
import Login from './pages/Login';
import Register from './pages/Register';
import PrivacyPolicy from './pages/PrivacyPolicy';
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


function App() {
  return (
    <AuthProvider>
      <Router>
        <Seo />
        <Routes>
          {/* Public Routes */}
          <Route path="/signin" element={<Login />} />
          <Route path="/signup" element={<Register />} />
          <Route path="/login" element={<Navigate to="/signin" replace />} />
          <Route path="/register" element={<Navigate to="/signup" replace />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />

          {/* Protected Routes (use sidebar + navbar layout) */}
          <Route
            path="/"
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
