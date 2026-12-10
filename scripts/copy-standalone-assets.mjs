import { cpSync, existsSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const standalone = path.join(root, '.next', 'standalone')
if (!existsSync(standalone)) {
    console.error('Standalone output was not created.')
    process.exit(1)
}
const pub = path.join(root, 'public')
if (existsSync(pub)) cpSync(pub, path.join(standalone, 'public'), { recursive: true })
cpSync(path.join(root, '.next', 'static'), path.join(standalone, '.next', 'static'), { recursive: true })
