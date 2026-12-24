import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { chromium } from '@playwright/test'

if (!existsSync('dist/index.html')) {
  console.error('dist/ is missing. Run `npm run build` before Lighthouse.')
  process.exit(1)
}

const chromePath = process.env.CHROME_PATH || chromium.executablePath()
if (!existsSync(chromePath)) {
  console.error(`Chrome executable not found at ${chromePath}. Install Playwright browsers or set CHROME_PATH.`)
  process.exit(1)
}

const result = spawnSync(process.execPath, ['node_modules/@lhci/cli/src/cli.js', 'autorun'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    CHROME_PATH: chromePath,
    LHCI_BUILD_CONTEXT__CURRENT_HASH:
      process.env.LHCI_BUILD_CONTEXT__CURRENT_HASH || 'local-workspace',
  },
})

process.exit(result.status ?? 1)
