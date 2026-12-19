import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'
import wallpaperHandler from './api/wallpaper.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/**
 * Dev-only middleware that serves Vercel's /api/wallpaper handler locally
 * using UNSPLASH_ACCESS_KEY / PEXELS_API_KEY from client/.env.local.
 * Keeps API keys strictly on the Node dev server and out of the browser bundle.
 */
function wallpaperDevProxyPlugin(mode) {
  return {
    name: 'mystudy-wallpaper-dev-proxy',
    configureServer(server) {
      const env = loadEnv(mode, __dirname, '')
      if (env.UNSPLASH_ACCESS_KEY && !process.env.UNSPLASH_ACCESS_KEY) {
        process.env.UNSPLASH_ACCESS_KEY = env.UNSPLASH_ACCESS_KEY
      }
      if (env.PEXELS_API_KEY && !process.env.PEXELS_API_KEY) {
        process.env.PEXELS_API_KEY = env.PEXELS_API_KEY
      }

      server.middlewares.use('/api/wallpaper', async (req, res) => {
        const url = new URL(req.url || '/', 'http://localhost:5173')
        req.query = Object.fromEntries(url.searchParams.entries())

        const resAdapter = {
          setHeader: (k, v) => res.setHeader(k, v),
          status(code) {
            res.statusCode = code
            return this
          },
          json(body) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify(body))
            return this
          },
          end(body) {
            res.end(body)
            return this
          },
        }

        try {
          await wallpaperHandler(req, resAdapter)
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: err?.message || 'Wallpaper proxy error' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  define: {
    'process.env': {},
  },
  plugins: [react(), tailwindcss(), wallpaperDevProxyPlugin(mode)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    fs: {
      allow: ['..']
    },
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://httptechnex.onrender.com',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'https://httptechnex.onrender.com',
        ws: true,
        changeOrigin: true,
      },
    },
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (
              id.includes('react/') ||
              id.includes('react-dom') ||
              id.includes('react-router')
            ) {
              return 'react-vendor';
            }
            if (
              id.includes('@blocknote') ||
              id.includes('@mantine')
            ) {
              return 'editor';
            }
            if (id.includes('lucide-react')) {
              return 'ui-vendor';
            }
            if (id.includes('axios')) {
              return 'client-utils';
            }
          }
        },
      },
    },
  },
}))
