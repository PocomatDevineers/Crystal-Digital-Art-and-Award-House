import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  // Proxy the API through the dev server so the browser sees it as same-origin.
  // httpOnly auth cookies (SameSite=Lax) are only sent on same-origin requests,
  // so this is what makes cookie auth work in local dev (5173 -> 3000).
  server: {
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: true },
      '/admin': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        // /admin is BOTH the API prefix and an SPA route. Only proxy real API
        // calls (fetch/XHR); a browser navigation to /admin or /admin/products
        // asks for text/html, so let Vite serve index.html for it.
        bypass: (req) =>
          req.headers.accept?.includes('text/html') ? '/index.html' : undefined,
      },
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
