import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import basicSsl from "@vitejs/plugin-basic-ssl";

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        tailwind(),
        basicSsl()
    ],
    server: {
        host: true
    }
});