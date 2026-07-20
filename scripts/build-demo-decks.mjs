import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')

const decks = [
  ['week-1-equation', 'generated/week-1-equation/slides.md'],
  ['epiq-cloud-transformation', 'generated/epiq-cloud-transformation/slides.md'],
  ['iphone-component-tour', 'generated/iphone-component-tour/slides.md'],
]

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: false,
    })
    child.on('exit', (code) => {
      if (code === 0)
        resolve()
      else
        reject(new Error(`${command} ${args.join(' ')} exited with code ${code ?? 'unknown'}`))
    })
    child.on('error', reject)
  })
}

async function main() {
  for (const [slug, slides] of decks) {
    await run('npx', ['slidev', 'build', slides, '--base', `/decks/${slug}/`])
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
