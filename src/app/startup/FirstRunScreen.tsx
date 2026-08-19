import { useRef, useState } from 'react'
import { Database, FlaskConical, TriangleAlert, Upload } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { importAll, readValidatedBackup } from '@/db/backup'
import { markArchiveInitialized } from '@/db/startup'
import { seedDemoData } from '@/db/seed'
import { recordBackup } from '@/services/backupJournal'
import { requestPersistence } from '@/services/storagePersistence'
import { describeError } from '@/lib/errorMessage'
import { setStartupPhase } from './startupState'
import { FirstRunOption } from './FirstRunOption'

type Choice = 'empty' | 'demo' | 'import'

/**
 * L'archivio è vuoto, e che cosa farne lo decide chi apre.
 *
 * **È la casella centrale del blocco 2 bis.** Prima, un archivio vuoto veniva riempito da solo con
 * i dati dimostrativi: `ensureSeeded()` guardava se le aziende erano zero e seminava. Ne seguiva
 * che uno sfratto del browser e un primo avvio fossero **indistinguibili** — chi riapriva dopo due
 * settimane trovava due aziende inventate al posto delle proprie, e nessun avviso. Toglieva
 * l'allarme senza togliere il danno.
 *
 * Perché la domanda si fa qui e non da una sentinella: lo sfratto prende l'origine intera
 * ([D27](../../../docs/work-plan/00-decisioni-tecniche.md)), quindi qualunque traccia scritta
 * fuori dall'archivio sopravviverebbe alla perdita e la nasconderebbe. Una scelta esplicita è
 * l'unica forma a prova di sfratto.
 */
export function FirstRunScreen() {
  const [busy, setBusy] = useState<Choice | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const run = async (choice: Choice, work: () => Promise<void>) => {
    setBusy(choice)
    setError(null)
    try {
      await work()
      setStartupPhase({ kind: 'ready' })
    } catch (caught) {
      setError(describeError(caught, "Non è stato possibile preparare l'archivio."))
    } finally {
      setBusy(null)
    }
  }

  /**
   * La conservazione si chiede **qui**, e senza attendere la risposta.
   *
   * Qui perché `persist()` va chiamata dentro un gesto dell'utente: su Firefox apre un pannello,
   * e un pannello aperto da solo viene chiuso al volo. Senza attendere perché quel pannello si
   * risolve solo quando l'utente risponde, e nel frattempo il primo avvio resterebbe fermo.
   * L'esito non si perde: sta nelle impostazioni, sempre leggibile.
   */
  const choose = (choice: Choice, work: () => Promise<void>) => {
    void requestPersistence()
    void run(choice, work)
  }

  return (
    <div className="min-h-full grid place-items-center px-4 py-8 tablet:px-6">
      <div className="w-full max-w-xl animate-in">
        <div className="flex justify-center mb-6">
          <Logo />
        </div>

        <h1 className="text-[24px] font-semibold tracking-tight text-center">
          L'archivio di questo browser è vuoto
        </h1>

        {/* Il titolo dice il fatto e non «benvenuto», perché questa schermata compare anche a chi
            i dati li aveva: è l'unico momento in cui una perdita si può ancora rimediare. */}
        <div className="mt-3 rounded-xl border border-warn/25 bg-warn/12 p-3.5 flex gap-2.5">
          <TriangleAlert size={16} className="text-warn shrink-0 mt-0.5" />
          <p className="text-[14px] text-fg leading-relaxed">
            <span className="font-medium">
              Se qui dentro avevi già i tuoi dati, non ricominciare da capo: importa l'ultimo
              backup.
            </span>{' '}
            Un archivio vuoto può voler dire che è la prima volta che apri Truck Track su questo
            browser, oppure che i dati sono stati rimossi — dal browser per fare spazio, o svuotando
            i dati del sito.
          </p>
        </div>

        <div className="mt-4 grid gap-2">
          <FirstRunOption
            icon={<Database size={16} />}
            title="Parti da zero"
            description="Un archivio vuoto: aziende, mezzi e viaggi li inserisci tu."
            onSelect={() => choose('empty', markArchiveInitialized)}
            disabled={busy !== null}
            busy={busy === 'empty'}
          />
          <FirstRunOption
            icon={<Upload size={16} />}
            title="Importa un backup"
            description="Riprendi da un file esportato da Truck Track. È la strada giusta se i dati li avevi già."
            onSelect={() => {
              void requestPersistence()
              fileInput.current?.click()
            }}
            disabled={busy !== null}
            busy={busy === 'import'}
          />
          <FirstRunOption
            icon={<FlaskConical size={16} />}
            title="Carica i dati dimostrativi"
            description="Due aziende, sei mezzi e otto mesi di viaggi inventati, per provare l'applicazione. Si sostituiscono quando vuoi dalle impostazioni."
            onSelect={() => choose('demo', seedDemoData)}
            disabled={busy !== null}
            busy={busy === 'demo'}
          />
          <input
            ref={fileInput}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (!file) return
              void run('import', async () => {
                const backup = await readValidatedBackup(file)
                await importAll(backup)
                // Dopo un ripristino l'ultimo backup è il file appena letto, non «mai»: la data
                // che conta è quella scritta dentro, non quella di oggi.
                recordBackup(backup.exportedAt)
              })
            }}
          />
        </div>

        {error && (
          <p className="mt-3 text-[14px] text-danger flex items-start gap-1.5">
            <TriangleAlert size={14} className="shrink-0 mt-0.5" /> {error}
          </p>
        )}

        <p className="mt-5 text-[13px] text-subtle leading-relaxed text-center">
          I dati restano su questo computer, dentro questo browser: nessun server, nessun account.
          Alla conferma chiediamo al browser di conservarli — l'esito è nelle impostazioni, insieme
          allo spazio occupato e alla data dell'ultimo backup.
        </p>
      </div>
    </div>
  )
}
