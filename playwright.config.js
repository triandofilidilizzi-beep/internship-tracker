import { defineConfig } from '@playwright/test'

const publishedUrl = process.env.SMOKE_BASE_URL
const localUrl = 'http://127.0.0.1:4173/internship-tracker/'

if (publishedUrl && new URL(publishedUrl).protocol !== 'https:') {
  throw new Error('SMOKE_BASE_URL должен использовать HTTPS.')
}

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.js',
  workers: 1,
  use: { baseURL: publishedUrl || localUrl, browserName: 'chromium' },
  webServer: publishedUrl ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --base /internship-tracker/',
    url: localUrl,
  },
})
