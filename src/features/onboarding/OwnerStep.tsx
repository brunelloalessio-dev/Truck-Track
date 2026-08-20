import { useState } from 'react'
import { Field, FieldGroup, Input } from '@/components/ui'
import { CompanyKindPicker } from '@/features/companies/CompanyKindPicker'
import { companyRepo, settingsRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import { SetupNav } from './SetupNav'
import { SetupStepLayout } from './SetupStepLayout'
import { OwnerArt } from './art/OwnerArt'
import type { Company, CompanyKind } from '@/entities/company'

export interface OwnerStepProps {
  /** Il titolare già creato: si arriva qui con un titolare solo tornando indietro dal passo 2. */
  company?: Company
  initialKind: CompanyKind
  onSaved: (company: Company) => void
}

/**
 * Passo 1 — di chi sono i mezzi, e come si chiama.
 *
 * **La scelta di specie è quella del blocco 9, riusata e non riscritta**: `CompanyKindPicker` è
 * puro, e il lessico di tutto il guscio — «I tuoi mezzi», «Punti di partenza», la voce Autisti che
 * sparisce — segue da solo appena il titolare diventa attivo.
 *
 * **Si chiedono due cose sole.** Partita IVA, contatti e logo restano al form del titolare, che
 * esiste per la modifica: chiederli qui allungherebbe di quattro campi il passo che sta davanti a
 * tutti gli altri, e sono dati che a un garage non appartengono affatto.
 */
export function OwnerStep({ company, initialKind, onSaved }: OwnerStepProps) {
  const [kind, setKind] = useState<CompanyKind>(company?.kind ?? initialKind)
  const [name, setName] = useState(company?.name ?? '')
  const [saving, setSaving] = useState(false)

  const personal = kind === 'personal'
  const trimmed = name.trim()

  const handleConfirm = async () => {
    if (!trimmed || saving) return
    setSaving(true)
    try {
      if (company) {
        // **`kind` non entra nel payload di modifica**, e non è una dimenticanza: la specie si
        // sceglie una volta sola. Cambiarla sposterebbe mezzi, viaggi e scadenze in un mondo che
        // non è il loro, senza spostarne una riga — vedi `CompanyKindPicker`.
        await companyRepo.update(company.id, { name: trimmed })
        onSaved({ ...company, name: trimmed })
        return
      }
      const created = await companyRepo.create({ name: trimmed, kind })
      /*
       * **Il titolare appena creato va reso attivo qui, e nessun altro lo fa.**
       * `companyRepo.create` non tocca `settings.activeCompanyId`, e il ripiego di
       * `useActiveCompanyId` preferisce un'azienda a un garage: creando un garage mentre esiste
       * già un'azienda, i passi 2, 3 e 4 scriverebbero sede, mezzo e prezzi sotto un titolare
       * diverso da quello che si sta guardando.
       */
      await settingsRepo.update({ activeCompanyId: created.id })
      onSaved(created)
    } catch (error) {
      showError(error, `Non è stato possibile salvare ${personal ? 'il garage' : "l'azienda"}.`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <SetupStepLayout
      art={<OwnerArt />}
      title="Di chi sono i mezzi"
      description="Mezzi, viaggi e costi restano separati per titolare: un'azienda non vede il garage di casa, e viceversa."
    >
      {company ? null : (
        <FieldGroup label="Tipo di titolare">
          <CompanyKindPicker value={kind} onChange={setKind} />
        </FieldGroup>
      )}

      <Field
        label={personal ? 'Nome del garage' : 'Ragione sociale'}
        hint={
          personal
            ? 'Solo per riconoscerlo: lo cambi quando vuoi.'
            : 'Il nome che compare in cima a ogni schermata e nei report.'
        }
      >
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoFocus
          placeholder={personal ? 'Auto di casa' : 'Trasporti Rossi Srl'}
        />
      </Field>

      {/* Il genere segue la specie, come in tutto il resto del progetto: «creata» è di «azienda»,
          e un garage non è un'azienda. */}
      <SetupNav
        onConfirm={() => void handleConfirm()}
        confirmLabel={company ? 'Salva e continua' : personal ? 'Crea il garage' : "Crea l'azienda"}
        disabled={!trimmed}
        saving={saving}
      />
    </SetupStepLayout>
  )
}
