import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 120000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor — surfaces backend error details in browser console
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error(
        `❌ [Nexon AI API] ${error.config?.method?.toUpperCase()} ${error.config?.url} → ${error.response.status}`,
        error.response.data
      );
    } else if (error.request) {
      console.error('❌ [Nexon AI API] No response from server (network / CORS / server down)');
    } else {
      console.error('❌ [Nexon AI API] Request setup error:', error.message);
    }
    return Promise.reject(error);
  }
);

export const sendMessage = async ({
  message,
  history = [],
  webSearch = false,
  language = 'en',
  signal,
}) => {
  const response = await API.post(
    '/chat',
    { message, history, webSearch, language },
    { signal }
  );
  return response.data;
};

export const checkServer = async () => {
  const response = await API.get('/health');
  return response.data;
};

export default API;