// Genera le immagini del marchio del programma installabile: l'icona dell'applicazione e le due
// immagini dell'installer. Si lancia con l'eseguibile di Electron, non con Node, perché il disegno lo
// fa un browser vero: `npm run brand:assets`, oppure
// `electron scripts/make-brand-assets.mjs [cartella di destinazione]` (predefinita: `resources/`).
//
// Il marchio è lo stesso di `src/components/LogoMark.tsx` — un percorso pianificato fra due nodi dentro
// una tessera — ed è monocromatico come tutta l'interfaccia (D12): le due metà del nome si distinguono
// per peso e intensità, non per tinta. I file generati stanno nel repository, così chi costruisce
// l'installer non ha bisogno di rigenerarli; questo script esiste per quando il marchio cambia.
import { app, BrowserWindow } from 'electron'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

// Lo script non deve toccare la cartella dati del programma vero.
app.setPath('userData', join(tmpdir(), 'truck-track-brand-assets'))

const OUT = resolve(process.argv[2] ?? 'resources')

const INK = '#0b0b0d'
const PAPER = '#f0f0f2'
const MUTED = '#8c8c94'

/**
 * Il marchio, disegnato pieno: tessera `tile`, percorso e nodi `mark`. Con `outline` la tessera ha un
 * filo di contorno scuro: serve all'icona, che sta anche su barre del titolo chiare dove una tessera
 * quasi bianca perderebbe la forma, e sulle barre scure il filo non si vede.
 */
function markSvg(tile, mark, size, outline = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 48 48">
    <rect width="48" height="48" rx="13" fill="${tile}"/>
    ${outline ? '<rect x=".6" y=".6" width="46.8" height="46.8" rx="12.4" fill="none" stroke="#0b0b0d" stroke-opacity=".22" stroke-width="1.2"/>' : ''}
    <path d="M13.5 34.5C13.5 26.5 22 27.5 24 23c2-4.5 2.5-8.5 10.5-9.5" fill="none" stroke="${mark}"
      stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="13.5" cy="34.5" r="5" fill="${mark}"/>
    <circle cx="13.5" cy="34.5" r="1.8" fill="${tile}"/>
    <circle cx="34.5" cy="13.5" r="5" fill="${mark}"/>
  </svg>`
}

// Il carattere è dichiarato qui e non lasciato al caso: `Inter`, quello dell'interfaccia, non è
// incluso nel programma, e senza questa riga il nome cambierebbe forma da una macchina all'altra.
const FONT = `'Segoe UI Variable Display','Segoe UI',Arial,sans-serif`

/** Barra laterale delle pagine di benvenuto e di fine: 164×314 px. */
function sidebarHtml() {
  return `<body style="margin:0;width:164px;height:314px;overflow:hidden;position:relative;
    background:linear-gradient(180deg,#141417 0%,${INK} 62%);font-family:${FONT};color:#fff">
    <svg style="position:absolute;left:-60px;bottom:-30px;opacity:.10" width="300" height="300" viewBox="0 0 48 48">
      <path d="M13.5 34.5C13.5 26.5 22 27.5 24 23c2-4.5 2.5-8.5 10.5-9.5" fill="none" stroke="#fff"
        stroke-width="1.1" stroke-linecap="round"/>
      <circle cx="13.5" cy="34.5" r="2.2" fill="none" stroke="#fff" stroke-width="1.1"/>
      <circle cx="34.5" cy="13.5" r="2.2" fill="#fff"/>
    </svg>
    <div style="position:absolute;left:22px;top:34px">${markSvg(PAPER, INK, 58)}</div>
    <div style="position:absolute;left:22px;top:108px;font-size:24px;letter-spacing:-.02em;line-height:1">
      <span style="font-weight:600">truck</span><span style="font-weight:400;color:${MUTED}">track</span>
    </div>
    <div style="position:absolute;left:22px;top:146px;width:24px;height:2px;background:#3a3a40"></div>
    <div style="position:absolute;left:22px;top:160px;width:124px;font-size:11.5px;line-height:1.45;color:${MUTED}">
      Pianificazione dei percorsi e gestione della flotta.
    </div>
  </body>`
}

/** Intestazione delle pagine interne dell'installer: 150×57 px, fondo bianco come la pagina. */
function headerHtml() {
  return `<body style="margin:0;width:150px;height:57px;overflow:hidden;background:#fff;font-family:${FONT};
    display:flex;align-items:center;justify-content:flex-end;gap:8px;padding-right:12px;box-sizing:border-box">
    ${markSvg(INK, '#ffffff', 30)}
    <span style="font-size:15px;letter-spacing:-.02em;color:${INK}">
      <span style="font-weight:600">truck</span><span style="font-weight:400;color:#6b6b73">track</span>
    </span>
  </body>`
}

/** L'icona: tessera chiara con il segno scuro, perché si legge sulla barra scura e sul menu Start chiaro. */
function iconHtml(size) {
  return `<body style="margin:0;background:transparent">${markSvg(PAPER, INK, size, true)}</body>`
}

// La finestra di disegno non può superare lo schermo: oltre, Electron la riduce in silenzio e
// l'immagine esce ritagliata e stirata. Il lato più lungo del disegno ingrandito resta sotto questo.
const MAX_SIDE = 760

/** Disegna una pagina ingrandita quanto basta e la riporta alla misura vera, ricontrollandola. */
async function render(html, width, height, transparent = false) {
  const scale = Math.max(1, Math.min(4, Math.floor(MAX_SIDE / Math.max(width, height))))
  const win = new BrowserWindow({
    width: width * scale,
    height: height * scale,
    useContentSize: true,
    show: false,
    frame: false,
    transparent,
    backgroundColor: transparent ? '#00000000' : '#ffffff',
    webPreferences: { offscreen: true },
  })
  const page = `<!doctype html><meta charset="utf-8"><style>html{zoom:${scale};overflow:hidden}</style>${html}`
  await win.loadURL(`data:text/html;base64,${Buffer.from(page).toString('base64')}`)
  await new Promise((done) => setTimeout(done, 400))
  // Si chiede il rettangolo del contenuto: Windows 11 disegna un bordo anche alle finestre senza
  // cornice, e una cattura intera uscirebbe di due pixel più grande.
  const shot = await win.webContents.capturePage({
    x: 0,
    y: 0,
    width: width * scale,
    height: height * scale,
  })
  win.destroy()
  await new Promise((done) => setTimeout(done, 300))
  const got = shot.getSize()
  if (got.width !== width * scale || got.height !== height * scale) {
    throw new Error(
      `Cattura di ${got.width}×${got.height} invece di ${width * scale}×${height * scale}`,
    )
  }
  return scale === 1 ? shot : shot.resize({ width, height, quality: 'best' })
}

/** BMP a 24 bit, righe dal basso e con il riempimento a 4 byte: il formato che NSIS legge. */
function bmpFrom(image) {
  const { width, height } = image.getSize()
  const bgra = image.toBitmap()
  const rowBytes = Math.ceil((width * 3) / 4) * 4
  const data = Buffer.alloc(rowBytes * height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const from = ((height - 1 - y) * width + x) * 4
      const to = y * rowBytes + x * 3
      data[to] = bgra[from]
      data[to + 1] = bgra[from + 1]
      data[to + 2] = bgra[from + 2]
    }
  }
  const head = Buffer.alloc(54)
  head.write('BM', 0)
  head.writeUInt32LE(54 + data.length, 2)
  head.writeUInt32LE(54, 10)
  head.writeUInt32LE(40, 14)
  head.writeInt32LE(width, 18)
  head.writeInt32LE(height, 22)
  head.writeUInt16LE(1, 26)
  head.writeUInt16LE(24, 28)
  head.writeUInt32LE(data.length, 34)
  return Buffer.concat([head, data])
}

/** ICO con una voce PNG per misura: Windows li legge dal Vista in poi. */
function icoFrom(pngs) {
  const head = Buffer.alloc(6)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(pngs.length, 4)
  const dir = Buffer.alloc(16 * pngs.length)
  let offset = head.length + dir.length
  pngs.forEach(({ size, png }, i) => {
    dir[i * 16] = size >= 256 ? 0 : size
    dir[i * 16 + 1] = size >= 256 ? 0 : size
    dir.writeUInt16LE(1, i * 16 + 4)
    dir.writeUInt16LE(32, i * 16 + 6)
    dir.writeUInt32LE(png.length, i * 16 + 8)
    dir.writeUInt32LE(offset, i * 16 + 12)
    offset += png.length
  })
  return Buffer.concat([head, dir, ...pngs.map(({ png }) => png)])
}

async function main() {
  mkdirSync(OUT, { recursive: true })

  writeFileSync(join(OUT, 'installerSidebar.bmp'), bmpFrom(await render(sidebarHtml(), 164, 314)))
  writeFileSync(join(OUT, 'installerHeader.bmp'), bmpFrom(await render(headerHtml(), 150, 57)))

  const pngs = []
  for (const size of [16, 24, 32, 48, 64, 128, 256]) {
    pngs.push({ size, png: (await render(iconHtml(size), size, size, true)).toPNG() })
  }
  writeFileSync(join(OUT, 'icon.ico'), icoFrom(pngs))
  writeFileSync(join(OUT, 'icon.png'), (await render(iconHtml(512), 512, 512, true)).toPNG())

  app.quit()
}

// Con un ascoltatore registrato Electron non esce da solo quando si chiude l'ultima finestra:
// l'uscita la decide `main`, alla fine.
app.on('window-all-closed', () => {})
// Mai `await app.whenReady()` al livello più alto: in un entry ESM Electron emette `ready` solo dopo
// aver caricato il modulo, quindi l'attesa non finirebbe mai. E `.catch` dopo `.then`: il secondo
// argomento di `.then` non vede gli errori lanciati da `main`, e con `window-all-closed` vuoto lo
// script resterebbe appeso senza dire niente.
app
  .whenReady()
  .then(main)
  .catch((error) => {
    process.stderr.write(`${error}\n`)
    app.exit(1)
  })
