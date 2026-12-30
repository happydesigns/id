import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { expect, it } from 'vitest'
import { reference, renderApi } from '../scripts/generate-api'

it('keeps the published export reference current', { timeout: 30_000 }, () => {
  expect(readFileSync(reference, 'utf8'), 'Run pnpm build:package and node scripts/generate-api.ts').toBe(renderApi())
})

it('tracks re-exported Studio options and ignores private declarations and spacing', { timeout: 30_000 }, () => {
  const root = mkdtempSync(join(tmpdir(), 'id-api-'))
  try {
    writeFileSync(join(root, 'package.json'), JSON.stringify({
      name: 'example',
      exports: { './studio/core': { types: './index.d.ts', import: './index.js' } },
    }))
    writeFileSync(join(root, 'index.d.ts'), 'export type { Options } from \'./project.js\'')
    const render = (source: string) => {
      writeFileSync(join(root, 'project.d.ts'), source)
      return renderApi(root)
    }
    const initial = render('export interface Options { guide?: boolean }')
    expect(initial).toContain('guide?: boolean')
    expect(render('type Private = number\nexport interface Options { guide? :   boolean }')).toBe(initial)
    const changed = render('export interface Options { guide: string }')
    expect(changed).not.toBe(initial)
    expect(changed).toContain('guide: string')
  }
  finally {
    rmSync(root, { recursive: true, force: true })
  }
})
