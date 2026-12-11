import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The site is a static file, but the estimator and enquiry form talk to the
// FastAPI service on port 8000. Proxying /api keeps the frontend code
// origin-relative, so the same build works behind the Python server in
// production without any environment switch.
const API_TARGET = process.env.AKJ_API_URL || 'http://127.0.0.1:8000'

const proxy = {
  '/api': {
    target: API_TARGET,
    changeOrigin: true,
  },
}

export default defineConfig({
  // Relative asset URLs keep the same build working at / locally and under
  // the /portfolio/ subpath on GitHub Pages.
  base: './',
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
