import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OBJECT_URL_REVOKE_DELAY_MS, downloadFile } from './downloadFile'

/**
 * `jsdom` non ha `URL.createObjectURL`: si sostituisce, insieme al click dell'anchor, per osservare
 * **che cosa** l'helper chiede al browser e **quando** libera l'indirizzo temporaneo.
 */
describe('downloadFile', () => {
  const created: Blob[] = []
  const clicked: { href: string; download: string; attached: boolean }[] = []
  const revoked: string[] = []
  const originalCreate = URL.createObjectURL
  const originalRevoke = URL.revokeObjectURL

  beforeEach(() => {
    vi.useFakeTimers()
    created.length = 0
    clicked.length = 0
    revoked.length = 0
    URL.createObjectURL = vi.fn((blob: Blob | MediaSource) => {
      created.push(blob as Blob)
      return `blob:test/${created.length}`
    })
    URL.revokeObjectURL = vi.fn((url: string) => {
      revoked.push(url)
    })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicked.push({
        href: this.href,
        download: this.download,
        attached: document.body.contains(this),
      })
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    // `jsdom` non ha questi due metodi: si rimettono come erano, non si lasciano a tutti i test.
    URL.createObjectURL = originalCreate
    URL.revokeObjectURL = originalRevoke
  })

  it('crea un Blob con il tipo dichiarato e lo fa scaricare con il nome dato', async () => {
    downloadFile('contenuto', 'viaggio.csv', 'text/csv;charset=utf-8')

    expect(created).toHaveLength(1)
    expect(created[0].type).toBe('text/csv;charset=utf-8')
    expect(await created[0].text()).toBe('contenuto')
    expect(clicked).toEqual([{ href: 'blob:test/1', download: 'viaggio.csv', attached: true }])
  })

  it('il BOM nel testo diventa i tre byte UTF-8 che Excel cerca', async () => {
    downloadFile('﻿a;b', 'x.csv', 'text/csv')
    const bytes = new Uint8Array(await created[0].arrayBuffer())
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf])
  })

  it('accetta anche dei byte, per il KMZ', async () => {
    downloadFile(new Uint8Array([80, 75, 3, 4]), 'x.kmz', 'application/vnd.google-earth.kmz')
    expect([...new Uint8Array(await created[0].arrayBuffer())]).toEqual([80, 75, 3, 4])
  })

  it("NON libera l'indirizzo subito dopo il click: il salvataggio non è ancora cominciato", () => {
    downloadFile('x', 'x.txt', 'text/plain')
    expect(revoked).toEqual([])
    vi.advanceTimersByTime(OBJECT_URL_REVOKE_DELAY_MS - 1)
    expect(revoked).toEqual([])
  })

  it('lo libera dopo il ritardo, una volta sola', () => {
    downloadFile('x', 'x.txt', 'text/plain')
    vi.advanceTimersByTime(OBJECT_URL_REVOKE_DELAY_MS)
    expect(revoked).toEqual(['blob:test/1'])
    vi.advanceTimersByTime(OBJECT_URL_REVOKE_DELAY_MS * 2)
    expect(revoked).toHaveLength(1)
  })

  it("toglie l'anchor dal documento, e programma comunque la revoca se il click solleva", () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
      throw new Error('click rifiutato')
    })
    expect(() => downloadFile('x', 'x.txt', 'text/plain')).toThrow('click rifiutato')
    expect(document.querySelector('a[download]')).toBeNull()
    vi.advanceTimersByTime(OBJECT_URL_REVOKE_DELAY_MS)
    expect(revoked).toEqual(['blob:test/1'])
  })

  it('non apre mai una finestra: nel desktop window.open(blob:) è negato in silenzio', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    downloadFile('x', 'x.txt', 'text/plain')
    expect(open).not.toHaveBeenCalled()
  })
})
