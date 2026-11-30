import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0', // ✅ मुख्य परिवर्तन: बाह्य उपकरणहरूलाई पहुँच अनुमति दिनुहोस्
    port: 5173,      // तपाईंको फ्रन्टएन्ड पोर्ट
  },
});