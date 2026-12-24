export type ProjectVariant = 'compressz' | 'sessionclock' | 'cinematch' | 'compressf'

export interface Project {
  name: string
  status: string
  variant: ProjectVariant
  description: string
  badges: string[]
  repoHref: string
  liveHref?: string
}

export const projects: Project[] = [
  {
    name: 'CompressZ',
    status: 'Active',
    variant: 'compressz',
    description: 'A browser-based toolkit for compressing and converting images, PDFs, video, audio, GIFs and SVGs, with OCR. Processing runs on your device.',
    badges: ['TypeScript', 'Vite', 'FFmpeg.wasm', 'PWA'],
    repoHref: 'https://github.com/ADJ189/CompressZ',
  },
  {
    name: 'Session Clock',
    status: 'Two builds',
    variant: 'sessionclock',
    description: 'A focus timer with animated canvas themes, an ambient sound mixer and a custom Pomodoro editor. Available in vanilla TypeScript and SvelteKit builds.',
    badges: ['TypeScript', 'Canvas', 'SvelteKit', 'Web Audio'],
    repoHref: 'https://github.com/ADJ189/Session-clock',
    liveHref: 'https://accurate-time.pages.dev',
  },
  {
    name: 'Cinematch',
    status: 'In rebuild',
    variant: 'cinematch',
    description: 'A quiz-driven movie and TV recommendation app using TMDB data, ratings and regional streaming availability. A vanilla TypeScript rebuild is underway.',
    badges: ['TypeScript', 'TMDB API'],
    repoHref: 'https://github.com/ADJ189/Cinematch',
  },
  {
    name: 'CompressF',
    status: 'Predecessor',
    variant: 'compressf',
    description: 'The Svelte-built predecessor to CompressZ. Its splash sequence and typography carried forward into CompressZ.',
    badges: ['Svelte', 'TypeScript'],
    repoHref: 'https://github.com/ADJ189/CompressF',
  },
]
