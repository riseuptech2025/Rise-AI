import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 120000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const sendMessage = async ({
  message,
  history = [],
  webSearch = false,
  language = 'en',
  signal,
}) => {
  const response = await API.post(
    '/chat',
    {
      message,
      history,
      webSearch,
      language,
    },
    { signal }
  );

  return response.data;
};

export const checkServer = async () => {
  const response = await API.get('/health');
  return response.data;
};

export default API;