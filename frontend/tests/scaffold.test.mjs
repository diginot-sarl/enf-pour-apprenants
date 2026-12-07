import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
test('version du lot et configuration shadcn', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(pkg.version, '0.1.0')
  const config = JSON.parse(await readFile(new URL('../components.json', import.meta.url), 'utf8'))
  assert.equal(config.tailwind.css, 'src/index.css')
})
