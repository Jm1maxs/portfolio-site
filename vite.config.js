import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'docs',
    rollupOptions: { input: ['index.html', 'game-experience.html', 'aigc.html', 'stylized-lab.html'] },
  },
})
