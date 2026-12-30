import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import ts from 'typescript'

export const reference = 'docs/content/4.reference/5.package-exports.md'

type Target = string | { types: string, import: string }
const code = (name: string) => '`' + name + '`'

// Resolve aliases at the package boundary. Internal declarations do not belong in the index.
export function renderApi(root = '.') {
  const manifest: { name: string, exports: Record<string, Target> } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
  const entries = Object.entries(manifest.exports)
  const files = entries.flatMap(([, target]) => typeof target === 'string' ? [] : [resolve(root, target.types)])
  const program = ts.createProgram(files, {
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, types: [],
  })
  const checker = program.getTypeChecker()
  const printer = ts.createPrinter({ removeComments: true, newLine: ts.NewLineKind.LineFeed })
  const lines = [
    '---',
    'title: Package exports',
    'description: Public import paths, values, types and Studio authoring signatures.',
    '---',
    '',
    'Generated from the package export map and its TypeScript declarations. See the [API reference](/reference/api) for usage and runtime requirements.',
    '',
    'Use `import type` for type-only names. The Studio and module declarations below show the public shapes. Import brand types from the package root and `StudioDocument` from `@happydesigns/id/studio/core`.',
  ]

  for (const [key, target] of entries) {
    const path = manifest.name + key.slice(1)
    lines.push('', '## ' + (key === '.' ? 'Package root' : key.slice(2)), '', code(path))
    if (typeof target === 'string') {
      lines.push('', target.endsWith('.mjs') ? 'Nuxt layer. Add this path to `extends`.' : target.endsWith('.css') ? 'CSS stylesheet.' : 'Package metadata.')
      continue
    }
    const file = program.getSourceFile(resolve(root, target.types))
    const module = file && checker.getSymbolAtLocation(file)
    if (!module) throw new Error('Missing declarations for ' + path + '. Run pnpm build:package first.')
    const values: string[] = []
    const types: string[] = []
    const declarations: string[] = []
    for (const symbol of checker.getExportsOfModule(module)) {
      const alias = symbol.flags & ts.SymbolFlags.Alias
      const original = alias ? checker.getAliasedSymbol(symbol) : symbol
      if (!original.declarations?.length) throw new Error('Unresolved export ' + path + ' ' + symbol.name)
      const typeOnly = symbol.declarations?.some(ts.isTypeOnlyExportDeclaration)
      if (!typeOnly && (original.flags & ts.SymbolFlags.Value)) values.push(symbol.name)
      else types.push(symbol.name)

      // Keep the authoring contracts readable without expanding inferred schemas and example data.
      if (key !== './studio/core' && !['./preview', './devtools', './module'].includes(key)
        && !(key === '.' && ['StudioColorCatalog', 'BrandModuleOptions'].includes(symbol.name))) continue
      if (symbol.name === 'default') continue
      for (const node of original.declarations) {
        const text = printer.printNode(ts.EmitHint.Unspecified, node, node.getSourceFile())
        declarations.push(ts.isVariableDeclaration(node) ? 'export declare const ' + text + ';' : text)
      }
    }
    if (values.length) lines.push('', '**Values**', '', values.sort().map(code).join(' '))
    if (types.length) lines.push('', '**Types**', '', types.sort().map(code).join(' '))
    if (declarations.length) lines.push('', '```ts', ...declarations.sort(), '```')
  }
  return lines.join('\n') + '\n'
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(reference, renderApi())
}
