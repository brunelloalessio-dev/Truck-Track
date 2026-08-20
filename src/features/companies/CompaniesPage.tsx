import { useState } from 'react'
import { Building2, Plus } from 'lucide-react'
import { Button, EmptyState, PageHeader } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useActiveCompanyId, useCompanies } from '@/app/data'
import { CompanyFormDialog } from './CompanyFormDialog'
import { CompanyGroup } from './CompanyGroup'
import type { Company } from '@/entities/company'

/**
 * **La pagina elenca i titolari, non le aziende**, e da qui in poi le due parole non sono più
 * sinonimi: un garage personale compare in questo elenco con gli stessi comandi — rendere attivo,
 * modificare, eliminare — e senza i campi che non gli appartengono. Titolo e sottotitolo lo dicono
 * invece di lasciarlo scoprire alla prima riga fuori posto.
 */
export function CompaniesPage() {
  const companies = useCompanies()
  const activeId = useActiveCompanyId()
  const [editing, setEditing] = useState<Company | null>(null)
  const [open, setOpen] = useState(false)

  const openNew = () => {
    setEditing(null)
    setOpen(true)
  }

  const openEdit = (company: Company) => {
    setEditing(company)
    setOpen(true)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Aziende e garage"
        subtitle="Ogni titolare ha mezzi, viaggi e costi separati dagli altri"
        actions={
          <Button variant="primary" onClick={openNew}>
            <Plus size={16} /> Nuovo titolare
          </Button>
        }
      />

      {companies.length === 0 ? (
        <div className="flex-1 grid place-items-center">
          <EmptyState
            icon={<Building2 size={20} />}
            title="Nessun titolare"
            description="Crea il primo — un'azienda o il tuo garage — per iniziare a inserire mezzi e pianificare viaggi."
            action={
              <Button variant="primary" onClick={openNew}>
                <Plus size={16} /> Nuovo titolare
              </Button>
            }
          />
        </div>
      ) : (
        // Le aziende prima, come nel selettore in alto e nel ripiego di `useActiveCompanyId`.
        <div className="flex-1 space-y-4">
          <CompanyGroup
            title="Aziende"
            companies={companies.filter((company) => company.kind === 'business')}
            activeId={activeId}
            onEdit={openEdit}
          />
          <CompanyGroup
            title="Personale"
            companies={companies.filter((company) => company.kind === 'personal')}
            activeId={activeId}
            onEdit={openEdit}
          />
        </div>
      )}

      <CompanyFormDialog open={open} onClose={() => setOpen(false)} company={editing} />
    </PageContainer>
  )
}
