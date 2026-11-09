// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'

/*
 * Il hook si prova **lanciandolo davvero**, con il JSON che gli manda Claude Code su stdin: è l'unico
 * modo di vedere ciò che è andato storto per mesi senza che nessuno lo notasse. Il `file_path` che
 * l'hook riceve su Windows ha le barre rovesce, la guardia cercava `/src/`, e il hook **non scattava
 * mai** — esce 0 anche quando rifiuta di guardare, quindi nessun errore lo ha mai detto.
 *
 * I percorsi sono stringhe di Windows scritte a mano, così il test vale anche su Linux, e un file
 * vero in una cartella temporanea per il controllo delle righe (H3), che legge dal disco.
 */
const HOOK = fileURLToPath(new URL('../.claude/hooks/guardrails.mjs', import.meta.url))

function runHook(input) {
  const result = spawnSync(process.execPath, [HOOK], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
  })
  return { code: result.status, out: result.stdout, err: result.stderr }
}

const edit = (file_path, new_string) => ({
  tool_name: 'Edit',
  tool_input: { file_path, new_string },
})

describe('il hook dei guardrail', () => {
  const made = []
  afterEach(() => {
    while (made.length) rmSync(made.pop(), { recursive: true, force: true })
  })

  it('su un percorso Windows con barre rovesce, blocca un `any` in src/', () => {
    const { code, err } = runHook(
      edit('C:\\Users\\x\\Truck-Track\\src\\features\\Foo.tsx', 'let a: any'),
    )
    expect(code).toBe(2)
    expect(err).toContain('H1')
  })

  it('su un percorso Windows, guarda anche electron/', () => {
    const { code, err } = runHook(
      edit('C:\\Users\\x\\Truck-Track\\electron\\main.ts', 'let a: any'),
    )
    expect(code).toBe(2)
    expect(err).toContain('H1')
  })

  it('lascia passare ciò che è lecito: l istanza del database in src\\db', () => {
    const { code } = runHook(
      edit('C:\\Users\\x\\Truck-Track\\src\\db\\db.ts', "import Dexie from 'dexie'"),
    )
    expect(code).toBe(0)
  })

  it('lascia passare la `net.fetch` dichiarata di protocol.ts, anche dentro un worktree', () => {
    const { code } = runHook(
      edit(
        'C:\\Users\\x\\Truck-Track\\.claude\\worktrees\\agent-1\\electron\\protocol.ts',
        'return net.fetch(pathToFileURL(file).toString())',
      ),
    )
    expect(code).toBe(0)
  })

  it('non guarda ciò che sta fuori da src/ ed electron/', () => {
    for (const file of [
      'C:\\Users\\x\\Truck-Track\\scripts\\guardrails.mjs',
      'C:\\Users\\x\\Truck-Track\\docs\\work-plan\\README.md',
      '/repo/vite.config.ts',
    ]) {
      expect(runHook(edit(file, 'let a: any')).code).toBe(0)
    }
  })

  it('H3: conta le righe del file a disco, col percorso così com è', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tt-hook-'))
    made.push(dir)
    // Il percorso deve contenere `electron/` per essere guardato, e il file deve esistere davvero.
    const folder = join(dir, 'electron')
    const file = join(folder, 'Long.ts')
    mkdirSync(folder)
    writeFileSync(file, 'x\n'.repeat(351))
    const { code, err } = runHook(edit(file, 'const a = 1'))
    expect(code).toBe(2)
    expect(err).toContain('H3')
  })

  it('è fail-open: un input rotto o vuoto esce 0 senza rumore', () => {
    for (const input of ['', 'non è json', '{}', JSON.stringify({ tool_input: null })]) {
      const { code, err } = runHook(input)
      expect(code).toBe(0)
      expect(err).toBe('')
    }
  })
})
