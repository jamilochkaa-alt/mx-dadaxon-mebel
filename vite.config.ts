import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Nisbiy yo'llar: sayt istalgan papkadan ochiladi (GitHub Pages)
  base: './',
  assetsInclude: ['**/*.hdr'],
  plugins: [react(), tailwindcss()],
})
