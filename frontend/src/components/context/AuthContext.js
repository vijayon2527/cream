import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axiosInstance from '../../utils/axiosInstance';
import dayjs from 'dayjs';

const AuthContext = createContext();
export default AuthContext;

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();

  // Utility: Retrieve stored tokens
  const getStoredTokens = () => {
    const storedTokens = localStorage.getItem('authTokens');
    return storedTokens ? JSON.parse(storedTokens) : null;
  };

  // States
  const [authTokens, setAuthTokens] = useState(getStoredTokens());
  const [user, setUser] = useState(() => {
    const tokens = getStoredTokens();
    if (tokens) {
      const decoded = jwtDecode(tokens.access);
      return { ...decoded, permissions: tokens.permissions || [] };
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  // Utility: Show notifications
  const notify = (msg, type = 'success') => {
    type === 'error' ? toast.error(msg) : toast.success(msg);
  };

  // Login
  const loginUser = async (credentials) => {
    try {
      const response = await axiosInstance.post('api/users/token/', credentials);
      const { access, refresh, permissions, role, department } = response.data;
      const decodedUser = jwtDecode(access);
  
      const updatedUser = {
        ...decodedUser,
        permissions: permissions || [],
        role,
        department
      };
  
      setAuthTokens({ access, refresh, permissions, role, department });
      setUser(updatedUser);
      localStorage.setItem(
        'authTokens',
        JSON.stringify({ access, refresh, permissions, role, department })
      );
  
      notify('Logged in successfully.');
      navigate('/dashboard');
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Login failed. Please try again.';
      notify(errorMsg, 'error');
    }
  };
  
  // Logout
  const logoutUser = () => {
    setAuthTokens(null);
    setUser(null);
    localStorage.removeItem('authTokens');
    notify('Logged out successfully.');
    navigate('/');
  };

  // Refresh Token
  const refreshToken = async () => {
    try {
      const response = await axiosInstance.post('/api/users/token/refresh/', {
        refresh: authTokens.refresh,
      });
      const { access, permissions } = response.data;
      const decodedUser = jwtDecode(access);

      setAuthTokens((prev) => ({ ...prev, access, permissions: permissions || [] }));
      setUser({ ...decodedUser, permissions: permissions || [] });
      localStorage.setItem(
        'authTokens',
        JSON.stringify({ ...authTokens, access, permissions: permissions || [] })
      );
    } catch (error) {
      console.error('Token refresh failed:', error);
      logoutUser();
    }
  };

  // Token Refresh Logic
  useEffect(() => {
    if (!authTokens) {
      setLoading(false);
      return;
    }

    const scheduleRefresh = () => {
      const decoded = jwtDecode(authTokens.access);
      const tokenExpirationTime = dayjs.unix(decoded.exp);
      const timeUntilExpiration = tokenExpirationTime.diff(dayjs(), 'milliseconds');

      if (timeUntilExpiration > 0) {
        return setTimeout(refreshToken, timeUntilExpiration - 60 * 1000); // Refresh 1 min before expiration
      }

      refreshToken();
    };

    const refreshTimeout = scheduleRefresh();
    setLoading(false);

    return () => clearTimeout(refreshTimeout);
  }, [authTokens]);

  // Sync with Local Storage Changes
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === 'authTokens') {
        const newTokens = event.newValue ? JSON.parse(event.newValue) : null;
        setAuthTokens(newTokens);

        if (newTokens) {
          const decodedUser = jwtDecode(newTokens.access);
          setUser({ ...decodedUser, permissions: newTokens.permissions || [] });
        } else {
          setUser(null);
          notify('Session ended. Please log in again.', 'error');
          navigate('/');
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => window.removeEventListener('storage', handleStorageChange);
  }, [navigate]);

  // Context Data
  const contextData = {
    user,
    authTokens,
    loginUser,
    logoutUser,
  };

  return (
    <AuthContext.Provider value={contextData}>
      {loading ? <div>Loading...</div> : children}
    </AuthContext.Provider>
  );
};
