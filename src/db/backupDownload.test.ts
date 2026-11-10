import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OBJECT_URL_REVOKE_DELAY_MS } from '@/lib/downloadFile'
import { downloadBackup, type BackupFile } from './backup'

/**
 * Il difetto che questo test inchioda: `downloadBackup` liberava l'indirizzo temporaneo **subito**
 * dopo `click()`. Ora passa da `downloadFile` e lo libera dopo `OBJECT_URL_REVOKE_DELAY_MS`.
 */
describe('downloadBackup', () => {
  const revoked: string[] = []
  const downloads: string[] = []
  const originalCreate = URL.createObjectURL
  const originalRevoke = URL.revokeObjectURL

  beforeEach(() => {
    vi.useFakeTimers()
    revoked.length = 0
    downloads.length = 0
    URL.createObjectURL = vi.fn(() => 'blob:test/1')
    URL.revokeObjectURL = vi.fn((url: string) => {
      revoked.push(url)
    })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      downloads.push(this.download)
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    URL.createObjectURL = originalCreate
    URL.revokeObjectURL = originalRevoke
  })

  const backup: BackupFile = {
    app: 'truck-track',
    schemaVersion: 6,
    exportedAt: '2026-11-10T09:30:00.000Z',
    data: {},
  }

  it("scarica con il nome datato e non libera l'indirizzo subito", () => {
    downloadBackup(backup)
    expect(downloads).toEqual(['truck-track-2026-11-10.json'])
    expect(revoked).toEqual([])
    vi.advanceTimersByTime(OBJECT_URL_REVOKE_DELAY_MS)
    expect(revoked).toEqual(['blob:test/1'])
  })
})
