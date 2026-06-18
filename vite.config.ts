import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: {
    proxy: {
      '/api': {
        target: 'https://capstone-project-lxp.duckdns.org',
        changeOrigin: true,
        secure: true,
      },
      '/oauth2': {
        target: 'https://capstone-project-lxp.duckdns.org',
        changeOrigin: true,
        secure: true,
      },
      '/login': {
        target: 'https://capstone-project-lxp.duckdns.org',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
