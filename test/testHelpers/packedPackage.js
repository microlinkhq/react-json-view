import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'

export const ROOT = path.resolve(__dirname, '../..')
export const PACKAGE_NAME = require(path.join(ROOT, 'package.json')).name

function packedFiles () {
  const output = execFileSync(
    'npm',
    ['pack', '--dry-run', '--json', '--ignore-scripts'],
    { cwd: ROOT, encoding: 'utf8' }
  )
  return JSON.parse(output)[0].files.map(({ path }) => path)
}

export function installPackedPackage (nodeModules) {
  const packageDir = path.join(nodeModules, PACKAGE_NAME)
  packedFiles().forEach(file => {
    fs.mkdirSync(path.dirname(path.join(packageDir, file)), { recursive: true })
    fs.copyFileSync(path.join(ROOT, file), path.join(packageDir, file))
  })
  return packageDir
}

export function linkDependency (nodeModules, name) {
  const target = path.join(nodeModules, name)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.symlinkSync(
    path.dirname(require.resolve(`${name}/package.json`)),
    target,
    'dir'
  )
}
