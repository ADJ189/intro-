import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'

const url = 'http://127.0.0.1:4387'
const server = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--host', '127.0.0.1', '--port', '4387'], {
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  stdio: 'inherit',
})
try {
  let ready = false
  for (let attempt = 0; attempt < 40; attempt++) {
    if (server.exitCode !== null) throw new Error('Preview server exited early')
    try {
      if ((await fetch(url)).ok) { ready = true; break }
    } catch { /* Preview is still starting. */ }
    await delay(250)
  }
  if (!ready) throw new Error('Preview server did not become reachable')
  const tests = spawn(process.execPath, ['--test', 'tests/preview.test.mjs'], {
    env: { ...process.env, TEST_BASE_URL: url },
    stdio: 'inherit',
  })
  process.exitCode = await new Promise((resolve, reject) => {
    tests.on('error', reject)
    tests.on('exit', (code) => resolve(code ?? 1))
  })
} finally {
  server.kill()
}

