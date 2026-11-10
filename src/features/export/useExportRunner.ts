import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { showError } from '@/app/errors'
import { copyText } from '@/lib/copyText'
import { downloadFile } from '@/lib/downloadFile'
import { exportWarnings } from '@/services/export/exportWarnings'
import { addressListText } from '@/services/export/shareLinks'
import { withInstant, type ExportBase } from '@/services/export/buildExportInput'
import type { TripExportInput } from '@/services/export/types'
import type { ExportItemId } from './exportItems'
import { buildExportedFile, type FileExportId } from './exportFiles'
import type { ShareKind } from './ShareLinksDialog'

export type PrintKind = 'tripSheet' | 'costSummary'

export interface PrintJob {
  kind: PrintKind
  /** L'input **fissato al clic**: una modifica mentre la finestra di stampa è aperta non lo cambia. */
  input: TripExportInput
}

const FILE_IDS: readonly ExportItemId[] = [
  'gpx',
  'kml',
  'kmz',
  'geojson',
  'stopsCsv',
  'costCsv',
  'tripJson',
]

function isFileId(id: ExportItemId): id is FileExportId {
  return FILE_IDS.includes(id)
}

/**
 * Che cosa fa ogni voce del menu: scarica un file, apre un elenco di collegamenti, copia o stampa.
 * **Ogni percorso passa da `showError`**: un generatore può sollevare (`TripExportError`), e una
 * voce che non fa nulla senza dire perché è il difetto peggiore di un menu.
 */
export function useExportRunner(base: ExportBase | undefined) {
  const [share, setShare] = useState<ShareKind | null>(null)
  const [printJob, setPrintJob] = useState<PrintJob | null>(null)

  const run = useCallback(
    (id: ExportItemId) => {
      if (!base) return
      try {
        const input = withInstant(base)
        if (isFileId(id)) {
          const file = buildExportedFile(id, input)
          downloadFile(file.content, file.fileName, file.mimeType)
          toast.success(`Esportato «${file.fileName}».`)
          // Le avvertenze dicono ciò che il file **non** contiene (traccia, orari): chi lo riceve
          // non vede il pianificatore, e un GPX senza traccia sembrerebbe completo.
          const warnings = exportWarnings(input)
          if (warnings.length > 0) toast.warning(warnings.join(' '), { duration: 10_000 })
          return
        }
        if (id === 'googleMaps' || id === 'waze') {
          setShare(id)
          return
        }
        if (id === 'addresses') {
          void copyText(addressListText(input))
            .then(() => toast.success('Indirizzi copiati negli appunti.'))
            .catch((error: unknown) => showError(error))
          return
        }
        setPrintJob({ kind: id, input })
      } catch (error) {
        showError(error, "Non è stato possibile preparare l'esportazione.")
      }
    },
    [base],
  )

  return {
    run,
    share,
    closeShare: useCallback(() => setShare(null), []),
    printJob,
    closePrint: useCallback(() => setPrintJob(null), []),
  }
}
