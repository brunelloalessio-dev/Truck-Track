import { useRef, useState } from 'react'
import { AlertTriangle, Download, RotateCcw, Upload } from 'lucide-react'
import { Button, Card, CardBody, CardHeader, useConfirm } from '@/components/ui'
import { downloadBackup, exportAll, importAll, readBackupFile } from '@/services/backup'
import { resetDatabase, seedDemoData } from '@/db/seed'
import { toast } from 'sonner'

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
      const backup = await readBackupFile(file)
      const summary = await importAll(backup)
      const total = Object.values(summary).reduce((sum, count) => sum + count, 0)
      setMessage(`Importati ${total} elementi dal backup del ${backup.exportedAt.slice(0, 10)}.`)
      setError(null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Importazione non riuscita')
      setMessage(null)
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
