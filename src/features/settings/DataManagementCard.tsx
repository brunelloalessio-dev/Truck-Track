import { useRef, useState } from 'react'
import { Download, KeyRound, RotateCcw, ShieldAlert, TriangleAlert, Upload } from 'lucide-react'
import { Button, Card, CardBody, CardHeader, useConfirm } from '@/components/ui'
import { downloadBackup, exportAll, importAll, readValidatedBackup } from '@/db/backup'
import { resetDatabase, seedDemoData } from '@/db/seed'
import { recordBackup } from '@/services/backupJournal'
import { describeError } from '@/lib/errorMessage'
import { dateShort } from '@/lib/format'
import { currentStorageWords } from '@/lib/storageWords'
import { BackupAgeNote } from './BackupAgeNote'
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
    try {
      const backup = await exportAll()
      downloadBackup(backup)
      // Si registra il momento in cui il file è stato prodotto e consegnato al browser. Che poi
      // l'utente lo salvi davvero non è osservabile da qui: nessuna API lo dice, e promettere di
      // saperlo sarebbe peggio che dichiarare che cosa si sta misurando.
      recordBackup(backup.exportedAt)
      setMessage('Backup scaricato.')
      setError(null)
    } catch (caught) {
      const text = describeError(caught, 'Esportazione non riuscita.')
      setError(text)
      setMessage(null)
      toast.error(text)
    }
  }

  const importData = async (file: File) => {
    try {
      // La validazione precede qualsiasi scrittura, e non è una formalità: l'importazione svuota
      // le tabelle prima di riempirle. Il controllo vive in `readValidatedBackup`, condiviso con
      // la schermata del primo avvio: due copie divergerebbero al primo cambiamento di schema.
      const backup = await readValidatedBackup(file)

      const confirmed = await confirm({
        title: 'Sostituire i dati attuali con quelli del backup?',
        description: `Il backup è del ${dateShort(backup.exportedAt)} e contiene ${countRows(backup)} elementi. I dati attuali verranno cancellati.`,
        confirmLabel: 'Importa e sostituisci',
        tone: 'danger',
      })
      if (!confirmed) return

      const summary = await importAll(backup)
      const total = Object.values(summary).reduce((sum, count) => sum + count, 0)
      // Dopo un ripristino l'ultimo backup è il file appena letto, con la data che porta scritta
      // dentro: non «oggi», e nemmeno «mai».
      recordBackup(backup.exportedAt)
      setMessage(
        `Importati ${total} elementi dal backup del ${dateShort(backup.exportedAt)}. La chiave di OpenRouteService non era nel file: se ti serve, reinseriscila qui accanto.`,
      )
      setError(null)
      toast.success(`Importati ${total} elementi.`)
    } catch (caught) {
      const text = describeError(caught, 'Importazione non riuscita.')
      setError(text)
      setMessage(null)
      toast.error(text)
    }
  }

  const restoreDemo = async () => {
    const confirmed = await confirm({
      title: 'Sostituire tutti i dati con quelli dimostrativi?',
      description:
        "Aziende, mezzi, rubrica, vettori con i loro listini e viaggi attuali verranno cancellati. L'operazione non è reversibile: se ti servono, esporta prima un backup.",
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
    } catch (caught) {
      const text = describeError(caught, 'Non è stato possibile ripristinare i dati dimostrativi.')
      setError(text)
      setMessage(null)
      toast.error(text)
    }
  }

  return (
    <Card>
      <CardHeader title="Dati e backup" subtitle={currentStorageWords().dataSubtitle} />
      <CardBody className="space-y-3">
        <BackupAgeNote />

        {/* I pulsanti stanno tutti qui e non nell'intestazione della scheda: a 375 px lo spazio
            accanto al titolo non basta, e un `whitespace-nowrap` che non entra non stringe il
            pulsante — gli fa **uscire il testo dai bordi**. Misurato, non dedotto: 21 px fuori. */}
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => void exportData()}>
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

        {/*
          **L'avviso sui dati personali sta qui, accanto al pulsante**, e non in una pagina di
          informativa: è dove la decisione si prende — [D25]. Un testo che si legge una volta e si
          dimentica non protegge nessuno.

          Nessun colore: il colore in questa applicazione dice uno stato, e «il file contiene dati
          personali» non è uno stato — è una proprietà permanente del file. Il peso lo dà
          `font-medium` sulla frase che conta, non una tinta (guardrail S4).
        */}
        <p className="flex items-start gap-2 text-[13px] text-muted leading-relaxed">
          <ShieldAlert size={13} className="shrink-0 mt-0.5" />
          <span>
            <span className="font-medium text-fg">
              Il file contiene dati personali degli autisti
            </span>{' '}
            — nomi, contatti, e le scadenze di patente, CQC, carta tachigrafica e visita medica.
            Trattalo come un documento riservato: sono nel backup apposta, perché ometterli
            renderebbe il file una copia infedele e al ripristino quelle scadenze sparirebbero senza
            dirlo.
          </span>
        </p>

        {/* Va detto prima, non scoperto dopo: il file è una copia fedele dei dati, non del
            computer su cui girano. */}
        <p className="flex items-start gap-2 text-[13px] text-subtle leading-relaxed">
          <KeyRound size={13} className="shrink-0 mt-0.5" />
          <span>
            Il file contiene aziende, mezzi, rubrica, viaggi e impostazioni. Non contiene la chiave
            di OpenRouteService, che sta fuori dall'archivio apposta: chi riceve il backup usa la
            propria.
          </span>
        </p>

        {message && <p className="text-[14px] text-success">{message}</p>}
        {error && (
          <p className="flex items-center gap-1.5 text-[14px] text-danger">
            <TriangleAlert size={13} /> {error}
          </p>
        )}
      </CardBody>
    </Card>
  )
}
