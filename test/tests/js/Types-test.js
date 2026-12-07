import { execFile } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { promisify } from 'util'
import { expect } from 'chai'
import { after, before } from 'mocha'

import {
  PACKAGE_NAME,
  ROOT,
  installPackedPackage,
  linkDependency
} from '../../testHelpers/packedPackage'

const execFileAsync = promisify(execFile)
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

function exportedNames () {
  const declarations = fs.readFileSync(path.join(ROOT, 'index.d.ts'), 'utf8')
  const names = declarations
    .match(/^export .*/gm)
    .filter(statement => !statement.startsWith('export default '))
    .map(statement => statement.match(/^export (?:interface|type) (\w+)/)?.[1])
  expect(names).to.have.length.above(0)
  expect(names, 'every named export of index.d.ts').to.not.include(undefined)
  return names
}

function consumerSource (names) {
  return `import * as React from 'react'
import ReactJson from '${PACKAGE_NAME}'
import type { ${names.join(', ')} } from '${PACKAGE_NAME}'

export const component: React.ComponentType<ReactJsonViewProps> = ReactJson
export const element = React.createElement(ReactJson, { src: { a: 1 } })
type Collapsed = React.ComponentProps<typeof ReactJson>['collapsed']
export const rejectsStringCollapsed: 'x' extends Collapsed ? never : true = true

export async function loadDynamically (): Promise<React.ComponentType<ReactJsonViewProps>> {
  return (await import('${PACKAGE_NAME}')).default
}
`
}

function writeConsumer (workspace, consumer, source) {
  const dir = path.join(workspace, consumer.name.replace(/\W+/g, '-'))
  fs.mkdirSync(dir)
  fs.writeFileSync(
    path.join(dir, 'package.json'),
    JSON.stringify({ type: consumer.type })
  )
  fs.writeFileSync(path.join(dir, 'consumer.ts'), source)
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
  return dir
}

function typecheckError (dir) {
  return execFileAsync(process.execPath, [TSC, '-p', dir]).then(
    () => null,
    error => new Error(error.stdout || error.message)
  )
}

describe('type declarations', function () {
  this.timeout(60000)

  let workspace
  const typecheckErrors = {}

  before(function () {
    workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'rjv-types-'))
    const nodeModules = path.join(workspace, 'node_modules')
    installPackedPackage(nodeModules)
    linkDependency(nodeModules, '@types/react')
    const source = consumerSource(exportedNames())
    CONSUMERS.forEach(consumer => {
      typecheckErrors[consumer.name] = typecheckError(
        writeConsumer(workspace, consumer, source)
      )
    })
  })

  after(async function () {
    await Promise.all(Object.values(typecheckErrors))
    fs.rmSync(workspace, { recursive: true, force: true })
  })

  CONSUMERS.forEach(consumer => {
    it(`types the default import as the component for ${consumer.name}`, async function () {
      const error = await typecheckErrors[consumer.name]
      if (error) throw error
    })
  })
})
