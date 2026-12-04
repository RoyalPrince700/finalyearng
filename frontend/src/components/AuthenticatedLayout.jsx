import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import CompleteProfile from './CompleteProfile';
import { useAuth } from '../context/AuthContext';
import { SignInPromptProvider } from '../context/SignInPromptContext';
import { needsProfileSetup } from '../utils/profile';

const AuthenticatedLayout = ({ children }) => {
  const { user, token, loading } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fix for mobile keyboard resizing
  useEffect(() => {
    const handleResize = () => {
      // On mobile, we want to ensure the layout fits the visual viewport
      // to prevent the keyboard from pushing the navbar off-screen.
      // We set the height of the root element or body to visualViewport height.
      if (window.visualViewport) {
        const height = window.visualViewport.height;
        document.body.style.height = `${height}px`;
        window.scrollTo(0, 0);
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
      window.visualViewport.addEventListener('scroll', handleResize);
      handleResize(); // Initial call
    }

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleResize);
        window.visualViewport.removeEventListener('scroll', handleResize);
        document.body.style.height = '100%'; // Reset on unmount
      }
    };
  }, []);

  if (loading && token) {
    return (
      <div className="fixed inset-0 flex h-full w-full items-center justify-center bg-white dark:bg-neutral-950">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-neutral-900 dark:border-white" />
      </div>
    );
  }

  const mainContent = needsProfileSetup(user) ? <CompleteProfile /> : children;

  return (
    <SignInPromptProvider>
    <div className="fixed inset-0 flex h-full w-full overflow-hidden bg-white dark:bg-neutral-950">
      {/* Sidebar stays fixed while main content scrolls */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileMenuOpen}
        onMobileClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Main content area scrolls independently */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-neutral-950">
        {/* Top navbar — auth actions; branding lives in sidebar header */}
        <div className="shrink-0 bg-white dark:bg-neutral-950">
          <Navbar onMenuClick={() => setIsMobileMenuOpen(true)} />
        </div>

        {/* Main content - full height for chat pages */}
        <div className="flex-1 flex flex-col min-h-0">
          {mainContent}
        </div>
      </div>
    </div>
    </SignInPromptProvider>
  );
};

export default AuthenticatedLayout;


