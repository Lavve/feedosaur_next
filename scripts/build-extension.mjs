import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'

const SOURCE = 'extension'
const TARGET = 'dist/extension'
const COPIED = [
  '_locales',
  'icons',
  'options.html',
  'popup.html',
  'styles.css',
]

const readJson = async path => JSON.parse(await readFile(path, 'utf8'))

const getTextKeys = async language =>
  Object.keys(await readJson(`${SOURCE}/_locales/${language}/messages.json`))
    .sort()
    .join()

if ((await getTextKeys('en')) !== (await getTextKeys('sv'))) {
  throw new Error('The languages of the extension do not have the same texts')
}

await rm(TARGET, { recursive: true, force: true })
await mkdir(TARGET, { recursive: true })
for (const name of COPIED) {
  await cp(`${SOURCE}/${name}`, `${TARGET}/${name}`, { recursive: true })
}

const { version } = await readJson('package.json')
const manifest = await readJson(`${SOURCE}/manifest.json`)
await writeFile(
  `${TARGET}/manifest.json`,
  JSON.stringify({ ...manifest, version }, null, 2)
)

await build({
  entryPoints: ['background', 'options', 'popup'].map(
    name => `${SOURCE}/src/${name}.ts`
  ),
  outdir: TARGET,
  bundle: true,
  target: 'chrome126',
  logLevel: 'warning',
})
console.log(`The extension is in ${TARGET}`)
