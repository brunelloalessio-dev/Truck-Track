// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { buildContentSecurityPolicy, CONNECT_SOURCES } from './contentSecurityPolicy'

/** Le direttive come una mappa: `nome` → fonti. */
function parse(policy: string): Map<string, string[]> {
  return new Map(
    policy.split(';').map((part) => {
      const [name = '', ...sources] = part.trim().split(/\s+/)
      return [name, sources]
    }),
  )
}

const policy = buildContentSecurityPolicy()
const directives = parse(policy)

describe('buildContentSecurityPolicy', () => {
  it('parte dal chiuso: tutto ciò che non è dichiarato è `self`, e script solo nostri', () => {
    expect(directives.get('default-src')).toEqual(["'self'"])
    expect(directives.get('script-src')).toEqual(["'self'"])
  })

  it('niente `unsafe-eval`, e `unsafe-inline` solo negli stili', () => {
    expect(policy).not.toContain('unsafe-eval')
    for (const [name, sources] of directives) {
      if (name !== 'style-src') expect(sources, name).not.toContain("'unsafe-inline'")
    }
    expect(directives.get('style-src')).toContain("'unsafe-inline'")
  })

  it('nessun carattere jolly nudo e nessun `http:` in chiaro', () => {
    for (const [name, sources] of directives) {
      for (const source of sources) {
        expect(source, name).not.toBe('*')
        expect(source, name).not.toBe('https:')
        expect(source, name).not.toMatch(/^http:/)
        // Un jolly è ammesso solo come sottodominio di un host intero: `https://*.host.tld`.
        if (source.includes('*')) expect(source, name).toMatch(/^https:\/\/\*\.[a-z0-9.-]+$/)
      }
    }
  })

  it('chiude ciò che il programma non usa: oggetti, sotto-frame, incorporamento', () => {
    expect(directives.get('object-src')).toEqual(["'none'"])
    expect(directives.get('frame-src')).toEqual(["'none'"])
    expect(directives.get('frame-ancestors')).toEqual(["'none'"])
    expect(directives.get('base-uri')).toEqual(["'self'"])
  })

  it('lascia a MapLibre i suoi worker, che nascono da un blob', () => {
    expect(directives.get('worker-src')).toEqual(['blob:'])
  })
})

/*
 * **Un servizio nuovo deve entrare nella CSP**, e questo test lo impone: rilegge da `src/` ogni host
 * `https://…` scritto nel codice e verifica che `connect-src` lo copra. Sono due cose lontane e nessuno
 * le tiene insieme a memoria: la prima prova di un servizio nuovo, nel programma desktop, sarebbe un
 * errore di rete senza spiegazione.
 *
 * **Il limite, dichiarato:** vede solo gli indirizzi scritti nei file. Gli host dei tasselli, dei
 * caratteri e degli sprite della mappa stanno nel JSON di stile remoto, e li copre il jolly
 * `*.basemaps.cartocdn.com` — misurato aprendo il pianificatore nel programma vero, non dedotto.
 */
const SRC = fileURLToPath(new URL('../src', import.meta.url))

/** * Host che compaiono in `src/` ma non sono connessioni: collegamenti `<a target="_blank">` * (openrouteservice, Google Maps, Waze che l'utente apre fuori dal programma) e namespace XML dei * formati di export (GPX, KML), che sono identificatori e non vengono mai richiesti. */ const LINK_ONLY_HOSTS =
  [
    'openrouteservice.org',
    'www.google.com',
    'waze.com',
    'www.topografix.com',
    'www.w3.org',
    'www.opengis.net',
  ]

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [full] : []
  })
}

function covers(source: string, host: string): boolean {
  const match = /^https:\/\/(\*\.)?(.+)$/.exec(source)
  if (match === null) return false
  const [, wildcard, base = ''] = match
  return wildcard ? host.endsWith(`.${base}`) : host === base
}

describe('connect-src e gli host di src/', () => {
  const hosts = new Set(
    sourceFiles(SRC).flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/https?:\/\/([a-z0-9.-]+)/gi)].map((found) =>
        (found[1] ?? '').toLowerCase(),
      ),
    ),
  )

  it('src/ dichiara almeno gli host che la CSP conosce', () => {
    // Se questo fallisce, il test non sta più guardando niente.
    expect(hosts.has('basemaps.cartocdn.com')).toBe(true)
    expect(hosts.has('api.openrouteservice.org')).toBe(true)
    expect(hosts.has('nominatim.openstreetmap.org')).toBe(true)
  })

  it('ogni host usato dal codice è coperto da connect-src', () => {
    const scoperti = [...hosts]
      .filter((host) => !LINK_ONLY_HOSTS.includes(host))
      .filter((host) => !CONNECT_SOURCES.some((source) => covers(source, host)))
    expect(scoperti, `host in src/ che connect-src non copre: ${scoperti.join(', ')}`).toEqual([])
  })

  it('connect-src non concede host che il codice non usa', () => {
    // Un host rimasto in elenco dopo aver tolto il servizio è una porta aperta senza motivo.
    const inutili = CONNECT_SOURCES.filter((source) => source !== "'self'")
      .filter((source) => !source.includes('*'))
      .filter((source) => !hosts.has(source.replace('https://', '')))
    expect(inutili).toEqual([])
  })
})
