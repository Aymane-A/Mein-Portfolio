import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { categories } from '../src/data/techstack.ts'

const root = resolve(import.meta.dirname, '..')
const output = resolve(root, 'public/img/skills')
await mkdir(output, { recursive: true })

const metadata = JSON.parse(await readFile(resolve(root, 'node_modules/simple-icons/data/simple-icons.json'), 'utf8'))
const brands = new Map(metadata.map(({ slug, hex }) => [slug, hex]))
const conceptIcons = {
  'concept-search': 'search',
  'concept-message': 'message-square',
  'concept-database': 'database',
  'concept-workflow': 'workflow',
  'concept-plug': 'plug',
  'concept-git-branch': 'git-branch',
  'concept-infinity': 'infinity',
}
const devicons = {
  css3: 'css3/css3-original.svg',
  javascript: 'javascript/javascript-original.svg',
  mysql: 'mysql/mysql-original.svg',
  scikitlearn: 'scikitlearn/scikitlearn-original.svg',
  linux: 'linux/linux-plain.svg',
  amazonwebservices: 'amazonwebservices/amazonwebservices-original.svg',
}

function channel(value) {
  const n = value / 255
  return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4
}
function luminance(hex) {
  const rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
  return channel(rgb[0]) * .2126 + channel(rgb[1]) * .7152 + channel(rgb[2]) * .0722
}
function contrast(a, b) {
  const l1 = luminance(a), l2 = luminance(b)
  return (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05)
}
function readableBrand(hex) {
  let rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
  const ink = [23, 23, 23]
  for (let step = 0; step <= 20; step++) {
    const amount = step * .04
    const mixed = rgb.map((value, i) => Math.round(value * (1 - amount) + ink[i] * amount))
    const candidate = mixed.map(value => value.toString(16).padStart(2, '0')).join('')
    if (contrast(candidate, 'f8f7f4') >= 3.2) return `#${candidate}`
  }
  return '#171717'
}

const logos = [...new Set(categories.flatMap(category => category.skills.map(skill => skill.logo)))]
for (const logo of logos) {
  if (logo === 'pinecone') {
    // Official black logomark: https://www.pinecone.io/brand/
    const svg = await readFile(resolve(output, 'pinecone.svg'), 'utf8')
    if (!svg.includes('<svg')) throw new Error('Pinecone SVG is missing')
    continue
  }
  let svg
  if (logo in conceptIcons) {
    const source = resolve(root, `node_modules/lucide-static/dist/esm/icons/${conceptIcons[logo]}.mjs`)
    svg = (await import(pathToFileURL(source).href)).default.replaceAll('currentColor', '#2F55D4')
  } else if (logo in devicons) {
    svg = await readFile(resolve(root, `node_modules/devicon/icons/${devicons[logo]}`), 'utf8')
    if (logo === 'javascript') svg = svg.replace('#F0DB4F', '#F7DF1E')
    if (logo === 'mysql') svg = svg.replaceAll('fill="#00618A"', 'fill="#4479A1" stroke="#4479A1" stroke-width="3.5" stroke-linejoin="round"')
    if (logo === 'scikitlearn') svg = svg.replaceAll('#f89939', '#bb5f0b').replaceAll('#3499cd', '#216f9b')
    if (logo === 'linux') svg = svg.replace('<svg ', '<svg fill="#171717" ')
  } else {
    const hex = brands.get(logo)
    if (!hex) throw new Error(`No official brand SVG for ${logo}`)
    svg = await readFile(resolve(root, `node_modules/simple-icons/icons/${logo}.svg`), 'utf8')
    svg = svg.replace('<svg ', `<svg fill="${logo === 'c' ? '#00599C' : readableBrand(hex)}" `)
  }
  await writeFile(resolve(output, `${logo}.svg`), svg)
}
for (const file of await readdir(output)) {
  if (file.endsWith('.svg') && !logos.includes(file.slice(0, -4))) {
    await unlink(resolve(output, file))
  }
}
console.log(`Generated ${logos.length} local skill icons`)
