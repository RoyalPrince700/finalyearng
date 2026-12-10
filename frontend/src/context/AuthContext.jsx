import { createContext, useCallback, useContext, useState, useEffect } from 'react';
import api from '../api/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Check if user is logged in on app start
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          // Set token in axios headers
          api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;

          // Get user data
          const response = await api.get('/auth/me');
          setUser(response.data.data);
          setToken(storedToken);
        } catch (error) {
          console.error('Auth check failed:', error);
          localStorage.removeItem('token');
          delete api.defaults.headers.common['Authorization'];
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, token } = response.data.data;

      // Store token and set user
      localStorage.setItem('token', token);
      localStorage.setItem('lastAuthMethod', 'email');
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      setToken(token);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const googleLogin = async (code) => {
    try {
      const response = await api.post('/auth/google', { code });
      const { user, token, isNewUser } = response.data.data;

      // Store token and set user
      localStorage.setItem('token', token);
      localStorage.setItem('lastAuthMethod', 'google');
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      setToken(token);

      return { success: true, user, isNewUser: Boolean(isNewUser) };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Google login failed'
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      const { user, token } = response.data.data;

      // Store token and set user
      localStorage.setItem('token', token);
      localStorage.setItem('lastAuthMethod', 'email');
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      setToken(token);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    setToken(null);
  };

  /** Replaces the stored session. Used when the confirmation link signs a
   *  student in on a browser that had no session yet. */
  const adoptSession = useCallback((nextUser, nextToken) => {
    localStorage.setItem('token', nextToken);
    api.defaults.headers.common['Authorization'] = `Bearer ${nextToken}`;
    setUser(nextUser);
    setToken(nextToken);
  }, []);

  const updateUser = (userData) => {
    setUser(prevUser => ({ ...prevUser, ...userData }));
  };

  const refreshUser = useCallback(async () => {
    const response = await api.get('/auth/me');
    setUser(response.data.data);
    return response.data.data;
  }, []);

  const resendConfirmEmail = async () => {
    try {
      const response = await api.post('/auth/resend-confirmation');
      if (response.data?.message === 'This email is already confirmed') {
        await refreshUser();
      }
      return {
        success: true,
        message: response.data?.message || 'Confirmation email sent'
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Could not send the confirmation email'
      };
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      const updatedUser = response.data.data;

      // Update local user state
      setUser(updatedUser);

      return { success: true, message: 'Profile updated successfully' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile'
      };
    }
  };

  /**
   * Saves the content-improvement preference and updates the cached user so
   * Settings reflects the new state without a refetch.
   */
  const updatePrivacyPreference = async ({ contentImprovementOptOut }) => {
    try {
      const response = await api.put('/auth/privacy', { contentImprovementOptOut });
      if (response.data?.data) {
        setUser(response.data.data);
      }
      return {
        success: true,
        message: response.data?.message || 'Privacy preference saved'
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update privacy preferences'
      };
    }
  };

  const updatePassword = async (passwordData) => {
    try {
      const response = await api.put('/auth/password', passwordData);

      return {
        success: true,
        message: response.data?.message || 'Password updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update password'
      };
    }
  };

  const deleteAccount = async () => {
    try {
      const response = await api.delete('/auth/account');

      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      setUser(null);
      setToken(null);

      return {
        success: true,
        message: response.data?.message || 'Account deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete account'
      };
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    googleLogin,
    register,
    logout,
    adoptSession,
    updateUser,
    refreshUser,
    resendConfirmEmail,
    updateProfile,
    updatePassword,
    updatePrivacyPreference,
    deleteAccount,
    isAuthenticated: !!token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
