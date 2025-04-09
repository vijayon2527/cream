import axios from 'axios';

// Define the base URL from environment variables
const BASE_URL = process.env.REACT_APP_API_URL;

// ✅ Function to get CSRF token from cookies
function getCSRFToken() {
  const name = 'csrftoken';
  const cookieValue = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return cookieValue ? cookieValue[2] : null;
}

// Create an Axios instance with default configurations
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
  withCredentials: true, // ✅ Include cookies like csrftoken
});

// Interceptor for adding Authorization and CSRF tokens
axiosInstance.interceptors.request.use(
  (config) => {
    // ✅ Add Bearer token from localStorage
    const authTokens = JSON.parse(localStorage.getItem('authTokens'));
    if (authTokens?.access) {
      config.headers['Authorization'] = `Bearer ${authTokens.access}`;
    }

    // ✅ Add CSRF token for unsafe methods
    const method = config.method?.toUpperCase();
    const isSafeMethod = ['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method);
    if (!isSafeMethod) {
      const csrfToken = getCSRFToken();
      if (csrfToken) {
        config.headers['X-CSRFToken'] = csrfToken;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor for handling responses and token refresh
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Timeout handling
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      console.error('Request timeout:', error.message);
      return Promise.reject({ message: 'Request timed out. Please try again later.', error });
    }

    // Handle 401 Unauthorized (access token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const authTokens = JSON.parse(localStorage.getItem('authTokens'));

      if (authTokens?.refresh) {
        try {
          const refreshResponse = await axios.post(`${BASE_URL}/api/users/token/refresh/`, {
            refresh: authTokens.refresh,
          });

          localStorage.setItem('authTokens', JSON.stringify(refreshResponse.data));

          axios.defaults.headers['Authorization'] = `Bearer ${refreshResponse.data.access}`;
          originalRequest.headers['Authorization'] = `Bearer ${refreshResponse.data.access}`;

          return axiosInstance(originalRequest);
        } catch (refreshError) {
          console.error('Token refresh failed:', refreshError);
          localStorage.removeItem('authTokens');
          window.location.href = '/'; // Redirect to login
          return Promise.reject(refreshError);
        }
      }
    }

    console.error('Request failed:', error.response || error.message);
    return Promise.reject(error);
  }
);

export default axiosInstance;
