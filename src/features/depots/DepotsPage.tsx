import { useId, useMemo, useState } from 'react'
import { Plus, Search, Warehouse } from 'lucide-react'
import { Button, Card, EmptyState, Input, PageHeader, Switch } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useActiveCompanyId, useDepots } from '@/app/data'
import { SetupGapNote } from '@/features/onboarding/SetupGapNote'
import { gatedBySetup } from '@/features/onboarding/setupGaps'
import { DepotFormDialog } from './DepotFormDialog'
import { DepotRow } from './DepotRow'
import type { Depot } from '@/entities/types'

export function DepotsPage() {
  const companyId = useActiveCompanyId()
  const noteId = useId()
  // `includeArchived: true` sempre: qui è l'interruttore sotto a decidere se mostrarle, non
  // l'hook — che di default le nasconde per tutti gli altri che lo leggono senza chiederle,
  // come il menu «Partenza da» di un viaggio nuovo — [D32].
  const depots = useDepots(companyId, { includeArchived: true })
  const [showArchived, setShowArchived] = useState(false)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Depot | null>(null)
  const [open, setOpen] = useState(false)

  const openNew = () => {
    setEditing(null)
    setOpen(true)
  }

  const openEdit = (depot: Depot) => {
    setEditing(depot)
    setOpen(true)
  }

  const visible = useMemo(
    () => depots.filter((depot) => showArchived || depot.archivedAt === null),
    [depots, showArchived],
  )

  // `depots` arriva già ordinata per nome da `useDepots`: filtrare non cambia l'ordine.
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return visible
    return visible.filter(
      (depot) =>
        depot.name.toLowerCase().includes(needle) || depot.address.toLowerCase().includes(needle),
    )
  }, [visible, query])

  const activeCount = useMemo(() => depots.filter((d) => d.archivedAt === null).length, [depots])

  return (
    <PageContainer>
      <PageHeader
        title="Sedi"
        subtitle={`${activeCount} sedi attive · punti di partenza dei viaggi`}
        actions={
          <Button variant="primary" onClick={openNew} {...gatedBySetup(!companyId, noteId)}>
            <Plus size={16} /> Nuova sede
          </Button>
        }
      />

      {/* Senza titolare il pulsante è spento, e la riga dice perché: debito 8, D40. */}
      <SetupGapNote id={noteId} needs={['company']} className="mb-4" />

      {/* Un solo campo, non due come in `PlacesPage`: qui la creazione passa dal dialogo, non
          dalla ricerca. La griglia a due colonne di quel modello lascerebbe metà riga vuota. */}
      <div className="relative mb-4 tablet:max-w-sm">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none"
        />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cerca per nome o indirizzo"
          className="pl-9"
        />
      </div>

      <div className="mb-4">
        <Switch checked={showArchived} onChange={setShowArchived} label="Mostra archiviati" />
      </div>

      {filtered.length === 0 ? (
        <div className="flex-1 grid place-items-center">
          <EmptyState
            icon={<Warehouse size={20} />}
            title={depots.length === 0 ? 'Nessuna sede' : 'Nessuna sede corrisponde'}
            description={
              depots.length === 0
                ? 'Aggiungi la prima sede per poter far partire un viaggio.'
                : 'Prova ad allargare la ricerca o a mostrare anche gli archiviati.'
            }
            action={
              depots.length === 0 && (
                <Button variant="primary" onClick={openNew} {...gatedBySetup(!companyId, noteId)}>
                  <Plus size={16} /> Nuova sede
                </Button>
              )
            }
          />
        </div>
      ) : (
        <Card className="flex-1 overflow-hidden">
          {filtered.map((depot) => (
            <DepotRow key={depot.id} depot={depot} onEdit={() => openEdit(depot)} />
          ))}
        </Card>
      )}

      {companyId && (
        <DepotFormDialog
          open={open}
          onClose={() => setOpen(false)}
          companyId={companyId}
          depot={editing}
        />
      )}
    </PageContainer>
  )
}
