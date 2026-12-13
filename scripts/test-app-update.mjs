// Browsertest: versienummer, wijzigingen-scherm en update-bolletje.
// Gebruik: npm run build && node scripts/test-app-update.mjs   (CHROMIUM_PAD=/usr/bin/chromium als Playwright geen eigen browser heeft)
import { chromium, devices } from 'playwright'
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'

const docs = new URL('../docs/', import.meta.url).pathname
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' }
const server = http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/visapp\//, '')
  if (!p || p.endsWith('/')) p += 'index.html'
  try { const b = await readFile(join(docs, p)); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(b) }
  catch { res.writeHead(404); res.end() }
})
await new Promise(r => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}/visapp/`

let fout = 0
const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fout++ }
const browser = await chromium.launch(process.env.CHROMIUM_PAD ? { executablePath: process.env.CHROMIUM_PAD } : {})

async function nieuw(online = version, init) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'] })
  if (init) await ctx.addInitScript(init)
  await ctx.route('**/version.json*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ version: online }) }))
  const page = await ctx.newPage()
  const fouten = []; page.on('pageerror', e => fouten.push(e.message))
  await page.goto(base); await page.waitForTimeout(2500)
  return { ctx, page, fouten }
}

// 1. Eerste keer: geen wijzigingen-scherm, geen bolletje; versie in menu opent wijzigingen
{
  const { ctx, page, fouten } = await nieuw()
  ok(await page.getByTestId('wijzigingen').count() === 0, 'eerste keer openen: geen wijzigingen-scherm')
  ok(await page.getByTestId('update-bolletje').count() === 0, 'zelfde versie online: geen bolletje')
  await page.getByTitle('Menu').click(); await page.waitForTimeout(500)
  const v = page.getByTestId('versie')
  ok((await v.innerText()).includes(`v${version}`), `menu toont v${version}`)
  ok((await v.boundingBox()).height >= 44, 'versieknop minstens 44 px hoog')
  await v.click(); await page.waitForTimeout(400)
  ok(await page.getByTestId('wijzigingen').isVisible(), 'tik op versie opent wijzigingen')
  await page.screenshot({ path: '/tmp/visapp-wijzigingen.png' })
  await page.getByRole('button', { name: 'Sluiten', exact: true }).last().click(); await page.waitForTimeout(400)
  ok(await page.getByTestId('wijzigingen').count() === 0, 'sluiten werkt')
  ok(fouten.length === 0, 'geen scriptfouten ' + fouten.join('; '))
  await ctx.close()
}

// 2. Na een update: één keer vanzelf, daarna niet meer; "niet meer tonen" blijft gelden
{
  const { ctx, page } = await nieuw(version, () => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.setItem('visapp.gezieneVersie', '1.0.0') } })
  ok(await page.getByTestId('wijzigingen').isVisible(), 'na update: wijzigingen verschijnen vanzelf')
  await page.getByRole('button', { name: 'Sluiten', exact: true }).last().click()
  await page.reload(); await page.waitForTimeout(2000)
  ok(await page.getByTestId('wijzigingen').count() === 0, 'na herladen: niet nog eens')
  await page.evaluate(() => localStorage.setItem('visapp.gezieneVersie', '1.0.0')); await page.reload(); await page.waitForTimeout(2000)
  await page.getByRole('button', { name: 'Niet meer tonen' }).click()
  await page.evaluate(() => localStorage.setItem('visapp.gezieneVersie', '1.0.0')); await page.reload(); await page.waitForTimeout(2000)
  ok(await page.getByTestId('wijzigingen').count() === 0, '"niet meer tonen" blijft gelden bij een volgende update')
  await ctx.close()
}

// 3. Nieuwere versie online: bolletje, knop bovenaan menu, nooit vanzelf herladen, gegevens blijven
{
  const { ctx, page } = await nieuw('99.0.0', () => localStorage.setItem('visapp.testgegeven', 'blijft'))
  ok(await page.getByTestId('update-bolletje').isVisible(), 'nieuwere versie online: oranje bolletje op menuknop')
  const voor = page.url(); await page.waitForTimeout(3000)
  ok(page.url() === voor, 'herlaadt niet vanzelf')
  await page.getByTitle('Menu').click()
  const knop = page.getByTestId('bijwerken')
  ok(await knop.isVisible() && (await knop.innerText()).includes('Nieuwe versie · bijwerken'), 'bovenaan menu: Nieuwe versie · bijwerken')
  await page.screenshot({ path: '/tmp/visapp-menu-update.png' })
  await Promise.all([page.waitForURL(/[?&]v=99\.0\.0/), knop.click()])
  ok(true, 'bijwerken laadt de nieuwe versie (?v=99.0.0)')
  ok(await page.evaluate(() => localStorage.getItem('visapp.testgegeven')) === 'blijft', 'bijwerken wist geen gegevens')
  await ctx.close()
}

// 4. Wijzigingen-scherm in donkere modus van de telefoon (app kent geen eigen donker thema)
{
  const ctx = await browser.newContext({ ...devices['iPhone 13'], colorScheme: 'dark' })
  await ctx.addInitScript(() => localStorage.setItem('visapp.gezieneVersie', '1.0.0'))
  const page = await ctx.newPage(); await page.goto(base); await page.waitForTimeout(2500)
  await page.screenshot({ path: '/tmp/visapp-wijzigingen-donker.png' })
  ok(await page.getByTestId('wijzigingen').isVisible(), 'donkere telefoon: wijzigingen zichtbaar')
  await ctx.close()
}

await browser.close(); server.close()
console.log(fout ? `${fout} test(s) mislukt` : 'Alle tests geslaagd')
process.exit(fout ? 1 : 0)
