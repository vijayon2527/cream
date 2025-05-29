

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
  const [authTokens, setAuthTokens] = useState(getStoredTokens);
  const [user, setUser] = useState(() => {
    const tokens = getStoredTokens();
    if (!tokens) return null;
    try {
      const decoded = jwtDecode(tokens.access);
      return { ...decoded, role: tokens.role || decoded.user_type };
    } catch (err) {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  // Utility: Show notifications
  const notify = (msg, type = 'success') =>
    type === 'error' ? toast.error(msg) : toast.success(msg);

  // Login
 const loginUser = async (credentials) => {
  try {
    const response = await axiosInstance.post('api/users/token/', credentials);
    console.log('Login response:', response.data);

    const { access, refresh, role, user_type } = response.data;  // <-- get user_type here
    const decodedUser = jwtDecode(access);
    const finalRole = role || user_type || decodedUser.role;

    if (!finalRole) {
      notify('User role is missing. Contact admin.', 'error');
      navigate('/');
      return;
    }

    const updatedUser = { ...decodedUser, role: finalRole };
    const tokenData = { access, refresh, role: finalRole };

    setAuthTokens(tokenData);
    setUser(updatedUser);
    localStorage.setItem('authTokens', JSON.stringify(tokenData));

    notify('Logged in successfully.');

    switch (finalRole) {
      case 'SUPER_ADMIN':
        navigate('/admindashboard');
        break;
      case 'PLACEMENT_OFFICER':
        navigate('/tpodashboard');
        break;
      case 'RECRUITER':
        navigate('/recruiterdashboard');
        break;
      case 'STUDENT':
        navigate('/studentdashboard');
        break;
      default:
        notify(`Unknown role: ${finalRole}. Contact admin.`, 'error');
        navigate('/');
    }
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
      const { access, role } = response.data;
      const decodedUser = jwtDecode(access);

      const updatedTokens = { ...authTokens, access, role };
      setAuthTokens(updatedTokens);
      setUser({ ...decodedUser, role });
      localStorage.setItem('authTokens', JSON.stringify(updatedTokens));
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
      const expirationTime = dayjs.unix(decoded.exp);
      const timeUntilExpiration = expirationTime.diff(dayjs(), 'milliseconds');

      if (timeUntilExpiration > 0) {
        return setTimeout(refreshToken, timeUntilExpiration - 60 * 1000); // Refresh 1 min before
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
      if (event.key !== 'authTokens') return;

      const newTokens = event.newValue ? JSON.parse(event.newValue) : null;
      setAuthTokens(newTokens);

      if (newTokens) {
        const decodedUser = jwtDecode(newTokens.access);
        setUser({ ...decodedUser, role: newTokens.role });
      } else {
        setUser(null);
        notify('Session ended. Please log in again.', 'error');
        navigate('/');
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
