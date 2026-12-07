import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'

export const ROOT = path.resolve(__dirname, '../..')
export const PACKAGE_NAME = require(path.join(ROOT, 'package.json')).name

function copyFiles (files, fromDir, toDir) {
  files.forEach(file => {
    fs.mkdirSync(path.dirname(path.join(toDir, file)), { recursive: true })
    fs.copyFileSync(path.join(fromDir, file), path.join(toDir, file))
  })
}

function packedFiles (packageRoot) {
  const output = execFileSync(
    'npm',
    ['pack', '--dry-run', '--json', '--ignore-scripts'],
    { cwd: packageRoot, encoding: 'utf8' }
  )
  return JSON.parse(output)[0].files.map(({ path }) => path)
}

export function stageTrackedFiles (stageDir) {
  const tracked = execFileSync('git', ['ls-files', '-z'], {
    cwd: ROOT,
    encoding: 'utf8'
  })
    .split('\0')
    .filter(Boolean)
  copyFiles(tracked, ROOT, stageDir)
  return stageDir
}

export function installPackedPackage (nodeModules, packageRoot = ROOT) {
  const packageDir = path.join(nodeModules, PACKAGE_NAME)
  copyFiles(packedFiles(packageRoot), packageRoot, packageDir)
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
