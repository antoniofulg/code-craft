import { strict as assert } from 'node:assert'
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'

const root = resolve(import.meta.dir, '..')
const source = resolve(root, 'skills')
const names = ['code-craft', 'code-audit']
const installed = Bun.argv[2] && resolve(Bun.argv[2])
const versions = new Set<string>()
let links = 0
let documents = 0

function load(file: string) {
  assert(lstatSync(file).isFile(), `Expected a regular file: ${file}`)
  const text = readFileSync(file, 'utf8')
  assert(text.trim() && text.endsWith('\n'), `Empty or unterminated: ${file}`)
  return text
}

function checkLinks(file: string, text: string) {
  const targets = new Set<string>()
  for (const [, link] of text.matchAll(/\]\(([^)]+)\)/g)) {
    if (link.startsWith('https://')) continue
    const [path, fragment] = link.split('#')
    const target = path ? resolve(dirname(file), path) : file
    const base = file.startsWith(source + '/') ? source : root
    assert(!relative(base, target).startsWith('..'), `Out of scope: ${link}`)
    const body = load(target)
    if (fragment) {
      const anchors = Array.from(body.matchAll(/^#+ (.+)$/gm), m =>
        m[1].toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-'))
      assert(anchors.includes(fragment), `Missing heading: ${link}`)
    }
    targets.add(target)
    links++
  }
  return targets
}

for (const name of names) {
  const dir = resolve(source, name)
  const entry = resolve(dir, 'SKILL.md')
  const text = load(entry)
  const front = text.match(/^---\n([\s\S]*?)\n---\n/)
  assert(front, `Missing frontmatter: ${name}`)
  const meta = Bun.YAML.parse(front[1]) as { name: string; description: string; metadata: { version: string } }
  assert.equal(meta.name, name)
  assert(meta.description.trim())
  assert.match(meta.metadata.version, /^\d+\.\d+\.\d+$/)
  versions.add(meta.metadata.version)
  const routed = checkLinks(entry, text)
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
  if (installed) {
    const inventory = (base: string) => readdirSync(base, { recursive: true }).sort()
    assert.deepEqual(inventory(resolve(installed, name)), inventory(dir), `Installed file set differs: ${name}`)
  }
  for (const item of files) {
    if (item.isDirectory()) continue
    const file = resolve(item.parentPath, item.name)
    assert(item.isFile() && file.endsWith('.md'), `Unexpected package asset: ${file}`)
    const body = load(file)
    if (file !== entry) {
      assert(routed.has(file), `Unreachable reference: ${file}`)
      checkLinks(file, body)
    }
    if (installed) assert.equal(load(resolve(installed, relative(source, file))), body, `Installed copy differs: ${file}`)
    documents++
  }
}
assert.equal(versions.size, 1, 'Skill versions disagree')
for (const path of ['README.md', 'NOTICE.md', 'evals/README.md']) {
  const file = resolve(root, path)
  checkLinks(file, load(file))
}
console.log(`${names.length} skills, ${documents} packaged documents, ${links} local links${installed ? ', installed copies match' : ''}`)
