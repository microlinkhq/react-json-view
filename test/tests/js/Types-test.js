import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { expect } from 'chai'

import {
  PACKAGE_NAME,
  ROOT,
  installPackedPackage,
  linkDependency
} from '../../testHelpers/packedPackage'

const TSC = require.resolve('typescript/bin/tsc')

const CONSUMERS = [
  {
    name: 'ESM under nodenext',
    type: 'module',
    module: 'nodenext',
    moduleResolution: 'nodenext'
  },
  {
    name: 'CommonJS under nodenext',
    type: 'commonjs',
    module: 'nodenext',
    moduleResolution: 'nodenext'
  },
  {
    name: 'ESM under node16',
    type: 'module',
    module: 'node16',
    moduleResolution: 'node16'
  },
  {
    name: 'CommonJS under node16',
    type: 'commonjs',
    module: 'node16',
    moduleResolution: 'node16'
  },
  {
    name: 'bundler',
    type: 'module',
    module: 'esnext',
    moduleResolution: 'bundler'
  },
  {
    name: 'node10',
    type: 'commonjs',
    module: 'commonjs',
    moduleResolution: 'node10',
    ignoreDeprecations: '6.0'
  }
]

function exportedTypeNames () {
  const declarations = fs.readFileSync(path.join(ROOT, 'index.d.ts'), 'utf8')
  const names = [
    ...declarations.matchAll(/^export (?:interface|type) (\w+)/gm)
  ].map(([, name]) => name)
  expect(names).to.have.length.above(0)
  return names
}

function consumerSource (typeNames) {
  return `import * as React from 'react'
import ReactJson from '${PACKAGE_NAME}'
import type { ${typeNames.join(', ')} } from '${PACKAGE_NAME}'

export const component: React.ComponentType<ReactJsonViewProps> = ReactJson
export const element = React.createElement(ReactJson, { src: { a: 1 } })
type Collapsed = React.ComponentProps<typeof ReactJson>['collapsed']
export const rejectsStringCollapsed: 'x' extends Collapsed ? never : true = true

export async function loadDynamically (): Promise<React.ComponentType<ReactJsonViewProps>> {
  return (await import('${PACKAGE_NAME}')).default
}
`
}

function typecheck (consumer, typeNames) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rjv-types-'))
  try {
    const nodeModules = path.join(dir, 'node_modules')
    installPackedPackage(nodeModules)
    linkDependency(nodeModules, '@types/react')
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ type: consumer.type })
    )
    fs.writeFileSync(path.join(dir, 'consumer.ts'), consumerSource(typeNames))
    fs.writeFileSync(
      path.join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          module: consumer.module,
          moduleResolution: consumer.moduleResolution,
          target: 'es2022',
          lib: ['es2022', 'dom'],
          strict: true,
          noEmit: true,
          types: [],
          ignoreDeprecations: consumer.ignoreDeprecations
        },
        files: ['consumer.ts']
      })
    )
    execFileSync(process.execPath, [TSC, '-p', dir], { encoding: 'utf8' })
  } catch (error) {
    throw new Error(`${consumer.name}: ${error.stdout || error.message}`)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

describe('type declarations', function () {
  this.timeout(60000)

  const typeNames = exportedTypeNames()

  CONSUMERS.forEach(consumer => {
    it(`type the default import as the component for ${consumer.name}`, function () {
      typecheck(consumer, typeNames)
    })
  })
})
