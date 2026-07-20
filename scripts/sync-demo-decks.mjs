import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')

const decks = [
  ['week-1-equation', 'week-1-equation'],
  ['epiq-cloud-transformation', 'epiq-cloud-transformation'],
  ['iphone-component-tour', 'iphone-component-tour'],
]

async function exists(filePath) {
  try {
    await fsp.access(filePath)
    return true
  }
  catch {
    return false
  }
}

async function main() {
  const targetRoot = path.join(projectRoot, 'public', 'decks')
  await fsp.mkdir(targetRoot, { recursive: true })

  for (const [slug, sourceSlug] of decks) {
    const source = path.join(projectRoot, 'generated', sourceSlug, 'dist')
    const target = path.join(targetRoot, slug)
    if (!(await exists(path.join(source, 'index.html'))))
      throw new Error(`Missing built deck: ${path.relative(projectRoot, source)}. Build it before syncing.`)

    await fsp.rm(target, { recursive: true, force: true })
    await fsp.cp(source, target, { recursive: true })
    console.log(`Synced ${slug}`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
