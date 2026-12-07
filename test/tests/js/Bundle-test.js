import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import vm from 'vm'
import webpack from 'webpack'
import { expect } from 'chai'
import { after, before } from 'mocha'

import webpackConfig from './../../../webpack/webpack.config'
import {
  PACKAGE_NAME,
  installPackedPackage,
  linkDependency,
  stageTrackedFiles
} from '../../testHelpers/packedPackage'

const DEFAULT_EXPORT_PROBES = {
  'an ESM import': [
    '--input-type=module',
    '-e',
    `import ReactJson from '${PACKAGE_NAME}'; console.log(typeof ReactJson)`
  ],
  'a CommonJS dynamic import': [
    '--input-type=commonjs',
    '-e',
    `import('${PACKAGE_NAME}').then(module => console.log(typeof module.default))`
  ],
  'a CommonJS require on Node.js without require(esm)': [
    '--no-experimental-require-module',
    '--input-type=commonjs',
    '-e',
    `console.log(typeof require('${PACKAGE_NAME}').default)`
  ]
}

function build (outputPath) {
  const config = {
    ...webpackConfig,
    output: { ...webpackConfig.output, path: outputPath },
    optimization: { minimize: false }
  }

  return new Promise((resolve, reject) => {
    webpack(config, (error, stats) => {
      if (error) return reject(error)
      if (stats.hasErrors()) {
        return reject(new Error(stats.toString('errors-only')))
      }
      resolve(path.join(outputPath, config.output.filename))
    })
  })
}

describe('dist bundle', function () {
  this.timeout(60000)

  let workspace
  let consumerDir
  let bundleFile

  before(async function () {
    workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'rjv-bundle-'))
    const checkout = stageTrackedFiles(path.join(workspace, 'checkout'))
    bundleFile = await build(path.join(checkout, 'dist'))
    consumerDir = path.join(workspace, 'consumer')
    const nodeModules = path.join(consumerDir, 'node_modules')
    installPackedPackage(nodeModules, checkout)
    linkDependency(nodeModules, 'react')
    linkDependency(nodeModules, 'react-dom')
  })

  after(function () {
    fs.rmSync(workspace, { recursive: true, force: true })
  })

  it('can be imported without a DOM (SSR)', function () {
    const code = fs.readFileSync(bundleFile, 'utf8')
    const module = { exports: {} }
    const contextWithoutDom = vm.createContext({
      module,
      exports: module.exports,
      require
    })

    vm.runInContext(code, contextWithoutDom, { filename: bundleFile })

    expect(module.exports.default).to.be.a('function')
  })

  Object.entries(DEFAULT_EXPORT_PROBES).forEach(([consumer, nodeArgs]) => {
    it(`resolves the published package's component from ${consumer}`, function () {
      const output = execFileSync(process.execPath, nodeArgs, {
        cwd: consumerDir,
        encoding: 'utf8'
      })
      expect(output.trim()).to.equal('function')
    })
  })
})
