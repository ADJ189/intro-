import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

export default defineConfig({
  output: 'static',
  site: 'https://intro-811.pages.dev',
  vite: { plugins: [tailwindcss()] },
})
