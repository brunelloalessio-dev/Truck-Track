import { useState } from 'react'
import { Building2, Plus } from 'lucide-react'
import { Button, EmptyState, PageHeader } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useActiveCompanyId, useCompanies } from '@/app/data'
import { CompanyCard } from './CompanyCard'
import { CompanyFormDialog } from './CompanyFormDialog'
import type { Company } from '@/entities/types'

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
        title="Aziende"
        subtitle="Ogni azienda ha flotta, rubrica e viaggi separati"
        actions={
          <Button variant="primary" onClick={openNew}>
            <Plus size={16} /> Nuova azienda
          </Button>
        }
      />

      {companies.length === 0 ? (
        <div className="flex-1 grid place-items-center">
          <EmptyState
            icon={<Building2 size={20} />}
            title="Nessuna azienda"
            description="Crea la prima azienda per iniziare a inserire mezzi e pianificare viaggi."
            action={
              <Button variant="primary" onClick={openNew}>
                <Plus size={16} /> Nuova azienda
              </Button>
            }
          />
        </div>
      ) : (
        <div className="flex-1 grid gap-3 content-start grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))]">
          {companies.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              isActive={company.id === activeId}
              onEdit={() => openEdit(company)}
            />
          ))}
        </div>
      )}

      <CompanyFormDialog open={open} onClose={() => setOpen(false)} company={editing} />
    </PageContainer>
  )
}
