import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button, Dialog, Field, Input, Select, Textarea } from '@/components/ui'
import { stopRepo } from '@/db/repositories'
import { STOP_PRIORITY_LABELS, VEHICLE_TYPES } from '@/entities/vehicleTypes'
import { stopDraftSchema, stopPatchFromDraft, toStopDraft, type StopDraft } from './stopFormSchema'
import type { Stop } from '@/entities/types'

export interface StopDetailDialogProps {
  open: boolean
  onClose: () => void
  /** La tappa da modificare. `null` quando il dialogo è chiuso e resta montato. */
  stop: Stop | null
  /**
   * Il viaggio è di un garage personale.
   *
   * **Restano la sosta, l'etichetta e le note; spariscono carico, finestra oraria, priorità e
   * tipologia richiesta.** I campi nascosti non diventano facoltativi nel modello — `demandKg`,
   * `demandM3` e `serviceMinutes` sono obbligatori su `Stop` e nascono a zero come già oggi — e i
   * tre vincoli si cancellano con `undefined` **esplicito** come sempre: chi apre questo dialogo su
   * una tappa personale non deve poter lasciare in archivio una finestra oraria che non vede più.
   */
  personal?: boolean
  /**
   * Apre il confronto fra vettore e mezzo proprio per questa tappa. **Assente = la voce non c'è**:
   * chi monta il dialogo la passa solo se il titolare può avere vettori (`canHaveCarriers`).
   */
  onCompareCarrier?: () => void
}

/**
 * Il dettaglio di una tappa: carico, sosta, finestra oraria, priorità, vincolo di tipologia, note.
 *
 * **È il primo chiamante di `stopRepo.update` di tutto il progetto.** Fino a qui una tappa si
 * poteva soltanto creare, spostare su e giù e cancellare: nasceva con 0 kg, 0 m³ e 20 minuti di
 * sosta e restava così per sempre, e i carichi realistici si vedevano solo perché li inventava il
 * seed. È la ragione per cui questo dialogo viene prima della ripartizione fra i mezzi — un
 * ottimizzatore che ripartisce tappe che pesano tutte zero costruisce vincoli che non possono mai
 * mordere.
 *
 * La finestra oraria si compila con due campi orari nativi: da tastiera e da telefono aprono il
 * selettore che l'utente già conosce, e la conversione in minuti la fa `stopFormSchema`, che è
 * puro e collaudato. Lasciarli entrambi vuoti vuol dire «nessun vincolo», ed è il caso normale.
 */
export function StopDetailDialog({
  open,
  onClose,
  stop,
  personal,
  onCompareCarrier,
}: StopDetailDialogProps) {
  const form = useForm<StopDraft, unknown, StopDraft>({
    resolver: zodResolver(stopDraftSchema),
    defaultValues: stop ? toStopDraft(stop) : undefined,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })
  const { errors } = form.formState

  // Il dialogo resta montato anche da chiuso: senza il reset, riaprendo la stessa tappa dopo aver
  // annullato si ritroverebbero dentro le modifiche appena scartate, e chi poi salvasse un altro
  // campo scriverebbe anche quelle. È la stessa ragione, e la stessa forma, del form mezzo.
  useEffect(() => {
    if (open && stop) form.reset(toStopDraft(stop))
  }, [open, stop, form])

  const save = form.handleSubmit(async (draft) => {
    if (!stop) return
    try {
      /*
       * **I tre vincoli nascosti si cancellano, non si conservano.** React Hook Form tiene il
       * valore di un controllo smontato — è misurato e scritto sul form del mezzo — quindi una
       * tappa che portasse una finestra oraria da un'importazione se la vedrebbe riscritta da un
       * dialogo che quel campo non lo mostra nemmeno. La cancellazione passa da `undefined`
       * **esplicito**, che è l'unica istruzione che `Table.update` di Dexie riconosce.
       */
      const patch = stopPatchFromDraft(draft)
      await stopRepo.update(
        stop.id,
        personal
          ? { ...patch, timeWindow: undefined, priority: undefined, requiredTypeId: undefined }
          : patch,
      )
      onClose()
    } catch {
      toast.error('Non è stato possibile salvare la tappa.')
    }
  })

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={stop ? stop.label : 'Dettaglio tappa'}
      description={stop?.address}
      footer={
        <>
          {/* Ingresso unico del confronto col vettore (Step 19): il peso e la destinazione
              esistono già qui. Compare solo se il titolare può avere vettori. */}
          {onCompareCarrier && (
            <Button className="mr-auto" onClick={onCompareCarrier}>
              Confronta con un vettore
            </Button>
          )}
          <Button onClick={onClose}>Annulla</Button>
          <Button
            variant="primary"
            onClick={() => void save()}
            disabled={form.formState.isSubmitting}
          >
            Salva tappa
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/*
          **Su un viaggio personale il carico non si chiede.** I tre campi restano nella bozza con i
          loro zeri — sono obbligatori su `Stop` e nascono così da sempre — ma chiederli vorrebbe
          dire far compilare a chi va al mare quanti chili scarica. Nascondere e non rendere
          facoltativo è deliberato: un campo obbligatorio invisibile produce un pulsante che non
          salva in silenzio, ed è un difetto che questo progetto ha già pagato una volta sul form
          del mezzo.
        */}
        {!personal && (
          <div>
            <p className="text-[13px] uppercase tracking-wide text-subtle font-medium mb-2">
              Carico da scaricare
            </p>
            {/* Tre numeri brevi con etichette brevi, che si leggono confrontandoli fra loro: è
              l'eccezione alla colonna singola che le _Regole grafiche_ ammettono. */}
            <div className="grid grid-cols-2 tablet:grid-cols-3 gap-3">
              <Field label="Peso (kg)" error={errors.demandKg?.message}>
                <Input
                  type="number"
                  step="10"
                  {...form.register('demandKg', { valueAsNumber: true })}
                />
              </Field>
              <Field label="Volume (m³)" error={errors.demandM3?.message}>
                <Input
                  type="number"
                  step="0.1"
                  {...form.register('demandM3', { valueAsNumber: true })}
                />
              </Field>
              <Field label="Bancali" hint="Facoltativo" error={errors.demandPallets?.message}>
                {/* `valueAsNumber` su un campo vuoto dà `NaN`, che qui è un valore e non un'assenza:
                  i bancali sono l'unico campo di carico che può restare in bianco, e vuoto deve
                  restare distinto da zero. */}
                <Input
                  type="number"
                  step="1"
                  {...form.register('demandPallets', {
                    setValueAs: (raw: string) => (raw === '' ? null : Number(raw)),
                  })}
                />
              </Field>
            </div>
          </div>
        )}

        <div>
          <p className="text-[13px] uppercase tracking-wide text-subtle font-medium mb-2">
            {personal ? 'Quanto ci si ferma' : 'Quando e quanto ci si ferma'}
          </p>
          <div className="grid grid-cols-2 tablet:grid-cols-3 gap-3">
            <Field label="Sosta (min)" error={errors.serviceMinutes?.message}>
              <Input
                type="number"
                step="5"
                {...form.register('serviceMinutes', { valueAsNumber: true })}
              />
            </Field>
            {!personal && (
              <>
                <Field label="Non prima di" error={errors.windowFrom?.message}>
                  <Input type="time" {...form.register('windowFrom')} />
                </Field>
                <Field label="Non dopo" error={errors.windowTo?.message}>
                  <Input type="time" {...form.register('windowTo')} />
                </Field>
              </>
            )}
          </div>
          {!personal && (
            <p className="text-[13px] text-subtle mt-1.5">
              Lasciando vuoti i due orari la tappa si serve quando capita.
            </p>
          )}
        </div>

        {/* Priorità e tipologia richiesta sono vincoli della **ripartizione**, che in un garage non
            esiste: un mezzo solo non ha niente da ripartire, e «questa tappa esige un frigorifero»
            non è una frase che si dice delle proprie commissioni. */}
        {!personal && (
          <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
            <Field label="Priorità">
              <Select {...form.register('priority')}>
                {Object.entries(STOP_PRIORITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Mezzo richiesto" hint="Solo se questa tappa esige una tipologia precisa">
              <Select {...form.register('requiredTypeId')}>
                <option value="">Qualsiasi mezzo</option>
                {VEHICLE_TYPES.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}

        <Field label="Note">
          <Textarea
            {...form.register('notes')}
            placeholder="Scarico dal cortile interno, citofonare al magazzino…"
          />
        </Field>
      </div>
    </Dialog>
  )
}
