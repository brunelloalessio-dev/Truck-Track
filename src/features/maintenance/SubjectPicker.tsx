import { Field, Select } from '@/components/ui'
import { MAINTENANCE_SUBJECT_LABELS } from '@/entities/maintenanceTypes'
import type { Driver, MaintenanceSubjectKind } from '@/entities/maintenance'
import type { ID, Vehicle } from '@/entities/types'
import type { Company } from '@/entities/company'
export interface SubjectPickerProps {
  kind: MaintenanceSubjectKind
  id: ID
  onChange: (kind: MaintenanceSubjectKind, id: ID) => void
  vehicles: Vehicle[]
  drivers: Driver[]
  company?: Company
  error?: string
}

/**
 * La scelta dell'intestatario, in due tempi: prima **di che specie**, poi **quale**.
 *
 * Due menu e non uno solo con tutto dentro, ed è una scelta: un elenco unico con mezzi, persone e
 * azienda mescolati costringerebbe a scorrere una flotta intera per arrivare a una persona, e
 * soprattutto renderebbe invisibile che le specie sono tre — che è precisamente la cosa che questo
 * modello vuole rendere ovvia. Con la specie in chiaro, anche i campi che compaiono sotto — i
 * chilometri, la cadenza a odometro — si spiegano da soli quando ci sono e quando no.
 *
 * L'azienda non ha un secondo menu: è una sola, ed è quella attiva.
 */
export function SubjectPicker({
  kind,
  id,
  onChange,
  vehicles,
  drivers,
  company,
  error,
}: SubjectPickerProps) {
  const options = kind === 'vehicle' ? vehicles : kind === 'driver' ? drivers : []

  return (
    <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
      <Field label="Specie di intestatario">
        <Select
          value={kind}
          onChange={(event) => {
            const next = event.target.value as MaintenanceSubjectKind
            // Cambiando specie l'identificativo di prima non vale più: tenerlo produrrebbe una riga
            // che punta a un mezzo dichiarandosi di una persona. Si sceglie il primo disponibile,
            // e per l'azienda l'unica risposta possibile.
            if (next === 'company') onChange(next, company?.id ?? '')
            else if (next === 'vehicle') onChange(next, vehicles[0]?.id ?? '')
            else onChange(next, drivers[0]?.id ?? '')
          }}
        >
          {(Object.keys(MAINTENANCE_SUBJECT_LABELS) as MaintenanceSubjectKind[]).map((value) => (
            <option key={value} value={value}>
              {MAINTENANCE_SUBJECT_LABELS[value]}
            </option>
          ))}
        </Select>
      </Field>

      {kind === 'company' ? (
        <Field label="Azienda" hint="È quella attiva: si cambia dal selettore in alto">
          <Select value={company?.id ?? ''} disabled>
            <option value={company?.id ?? ''}>{company?.name ?? '—'}</option>
          </Select>
        </Field>
      ) : (
        <Field
          label={kind === 'vehicle' ? 'Mezzo' : 'Persona'}
          error={error}
          hint={
            options.length === 0
              ? kind === 'vehicle'
                ? 'Nessun mezzo in flotta'
                : 'La rubrica è vuota: le persone si aggiungono dalla sezione Autisti'
              : undefined
          }
        >
          <Select
            value={id}
            onChange={(event) => onChange(kind, event.target.value)}
            disabled={options.length === 0}
          >
            {options.length === 0 && <option value="">—</option>}
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {'plate' in option && option.plate
                  ? `${option.name} · ${option.plate}`
                  : option.name}
              </option>
            ))}
          </Select>
        </Field>
      )}
    </div>
  )
}
