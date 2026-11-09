import { afterEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactElement } from 'react'
import { ConfirmProvider } from '@/components/ui'
import { companyRepo } from '@/db/repositories'
import { DepotsPage } from '@/features/depots/DepotsPage'
import { DriversPage } from '@/features/drivers/DriversPage'
import { MaintenancePage } from '@/features/maintenance/MaintenancePage'
import { TripFormDialog } from '@/features/trips/TripFormDialog'
import { TripsPage } from '@/features/trips/TripsPage'
import { FleetPage } from '@/features/vehicles/FleetPage'

/**
 * Il debito 8, **cablato davvero**: le cinque schermate montate sopra un archivio vuoto, con Dexie
 * vero su `fake-indexeddb`, e il dialogo del viaggio per un titolare che non ha ancora una sede.
 *
 * Non basta che la nota e `gatedBySetup` funzionino da soli: il difetto era un `disabled` scritto a
 * mano in nove punti, e un decimo punto scritto così passerebbe da tutti i test dei pezzi. Qui si
 * guarda il **risultato**: ogni pulsante spento è collegato a una riga che c'è, e quella riga dice
 * perché.
 */
const MISSING_COMPANY = 'Un’azienda o il tuo garage'
const MISSING_DEPOT = 'La sede da cui partono i viaggi'

function inApp(element: ReactElement) {
  return render(
    <MemoryRouter>
      <ConfirmProvider>{element}</ConfirmProvider>
    </MemoryRouter>,
  )
}

// L'unico dato che un test scrive è il titolare del dialogo: si toglie dai repository, perché una
// UI — e un suo test — non apre Dexie (H4), e l'archivio vuoto serve a tutti gli altri.
let created: string | undefined
afterEach(async () => {
  if (created) await companyRepo.remove(created)
  created = undefined
})

/** La nota che spiega, trovata dal testo, e l'`id` a cui i pulsanti devono puntare. */
async function noteFor(text: string): Promise<string> {
  const line = await screen.findByText(text)
  const note = line.closest('[id]')
  expect(note).not.toBeNull()
  return note!.id
}

describe('senza titolare, ogni pulsante spento spiega perché', () => {
  const pages: { name: string; element: ReactElement; buttons: RegExp[] }[] = [
    { name: 'Viaggi', element: <TripsPage />, buttons: [/Nuovo viaggio/] },
    { name: 'Sedi', element: <DepotsPage />, buttons: [/Nuova sede/] },
    { name: 'Flotta', element: <FleetPage />, buttons: [/Nuovo mezzo/, /Aggiungi mezzo/] },
    { name: 'Autisti', element: <DriversPage />, buttons: [/Nuova persona/, /Aggiungi persona/] },
    { name: 'Manutenzioni', element: <MaintenancePage />, buttons: [/Scadenza/, /Voce/] },
  ]

  for (const page of pages) {
    it(`${page.name}: i pulsanti sono spenti e puntano alla riga che dice cosa manca`, async () => {
      inApp(page.element)
      const noteId = await noteFor(MISSING_COMPANY)

      for (const name of page.buttons) {
        // `getAllByRole` perché lo stato vuoto ripete il pulsante dell'intestazione: **tutti** vanno.
        const found = screen
          .getAllByRole('button', { name })
          .filter((button) => !button.closest('[role="tablist"]'))
        expect(found.length).toBeGreaterThan(0)
        for (const button of found) {
          expect(button).toBeDisabled()
          expect(button).toHaveAttribute('aria-describedby', noteId)
        }
      }
      // E la riga ha un modo di risolvere, raggiungibile anche da tastiera: un pulsante acceso.
      expect(screen.getByRole('button', { name: /Comincia/ })).toBeEnabled()
    })
  }
})

describe('il dialogo del viaggio, per un titolare senza sedi', () => {
  it('«Crea e pianifica» è spento e dice che manca la sede, non il mezzo', async () => {
    const company = await companyRepo.create({ name: 'Trasporti Prova', kind: 'business' })
    created = company.id
    inApp(<TripFormDialog open onClose={() => undefined} companyId={company.id} />)

    const noteId = await noteFor(MISSING_DEPOT)
    const create = await screen.findByRole('button', { name: 'Crea e pianifica' })
    await waitFor(() => expect(create).toBeDisabled())
    expect(create).toHaveAttribute('aria-describedby', noteId)
    expect(screen.queryByText('Almeno un mezzo in flotta')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Riprendi da dove eri/ })).toBeEnabled()
  })
})
