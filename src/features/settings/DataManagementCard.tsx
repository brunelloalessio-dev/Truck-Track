import { useRef, useState } from 'react'
import { AlertTriangle, Download, RotateCcw, Upload } from 'lucide-react'
import { Button, Card, CardBody, CardHeader, useConfirm } from '@/components/ui'
import { downloadBackup, exportAll, importAll, readBackupFile } from '@/services/backup'
import { backupFileSchema } from '@/services/backupSchema'
import { resetDatabase, seedDemoData } from '@/db/seed'
import { dateShort } from '@/lib/format'
import { toast } from 'sonner'

/** Quanti elementi contiene un backup, per dirlo prima di sostituire tutto. */
function countRows(backup: { data: Record<string, unknown[]> }): number {
  return Object.values(backup.data).reduce((sum, rows) => sum + rows.length, 0)
}

export function DataManagementCard() {
  const confirm = useConfirm()
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const exportData = async () => {
    downloadBackup(await exportAll())
    setMessage('Backup scaricato.')
    setError(null)
  }

  const importData = async (file: File) => {
    try {
      const parsed = await readBackupFile(file)

      // La validazione precede qualsiasi scrittura, e non è una formalità: l'importazione
      // svuota le tabelle prima di riempirle, quindi un file troncato o corrotto che passasse
      // inosservato cancellerebbe i dati buoni senza lasciare nulla al loro posto. Qui non c'è
      // un server da cui recuperare.
      const validation = backupFileSchema.safeParse(parsed)
      if (!validation.success) {
        const firstIssue = validation.error.issues[0]
        const issuePath = firstIssue?.path.join(' → ')
        setError(
          `Il file non è un backup valido e non è stato importato.${issuePath ? ` Primo problema: ${issuePath}.` : ''}`,
        )
        setMessage(null)
        toast.error('Backup non valido: nessun dato è stato modificato.')
        return
      }

      const backup = validation.data
      const confirmed = await confirm({
        title: 'Sostituire i dati attuali con quelli del backup?',
        description: `Il backup è del ${dateShort(backup.exportedAt)} e contiene ${countRows(backup)} elementi. I dati attuali verranno cancellati.`,
        confirmLabel: 'Importa e sostituisci',
        tone: 'danger',
      })
      if (!confirmed) return

      const summary = await importAll(backup)
      const total = Object.values(summary).reduce((sum, count) => sum + count, 0)
      setMessage(`Importati ${total} elementi dal backup del ${dateShort(backup.exportedAt)}.`)
      setError(null)
      toast.success(`Importati ${total} elementi.`)
    } catch (caught) {
      const errorText = caught instanceof Error ? caught.message : 'Importazione non riuscita'
      setError(errorText)
      setMessage(null)
      toast.error(errorText)
    }
  }

  const restoreDemo = async () => {
    const confirmed = await confirm({
      title: 'Sostituire tutti i dati con quelli dimostrativi?',
      description:
        'Aziende, mezzi, rubrica e viaggi attuali verranno cancellati. L\'operazione non è reversibile: se ti servono, esporta prima un backup.',
      confirmLabel: 'Sostituisci tutto',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await resetDatabase()
      await seedDemoData()
      setMessage('Dati dimostrativi ripristinati.')
      setError(null)
      toast.success('Dati dimostrativi ripristinati.')
    } catch {
      setError('Non è stato possibile ripristinare i dati dimostrativi.')
      toast.error('Non è stato possibile ripristinare i dati dimostrativi.')
    }
  }

  return (
    <Card>
      <CardHeader
        title="Dati e backup"
        subtitle="I dati vivono in questo browser: senza backup si perdono svuotando i dati del sito"
      />
      <CardBody className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void exportData()}>
            <Download size={15} /> Esporta backup
          </Button>
          <Button onClick={() => fileInput.current?.click()}>
            <Upload size={15} /> Importa backup
          </Button>
          <Button variant="danger" onClick={() => void restoreDemo()}>
            <RotateCcw size={15} /> Ripristina dati dimostrativi
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void importData(file)
              event.target.value = ''
            }}
          />
        </div>

        {message && <p className="text-[14px] text-success">{message}</p>}
        {error && (
          <p className="flex items-center gap-1.5 text-[14px] text-danger">
            <AlertTriangle size={13} /> {error}
          </p>
        )}
      </CardBody>
    </Card>
  )
}
