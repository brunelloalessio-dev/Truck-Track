import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, House, Plus } from 'lucide-react'
import { Button, EmptyState, PageHeader } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useActiveCompanyId, useCompanies } from '@/app/data'
import { newOwnerLink } from '@/features/onboarding/setupPath'
import { CompanyFormDialog } from './CompanyFormDialog'
import { CompanyGroup } from './CompanyGroup'
import type { Company } from '@/entities/company'

/**
 * **La pagina elenca i titolari, non le aziende**, e da qui in poi le due parole non sono più
 * sinonimi: un garage personale compare in questo elenco con gli stessi comandi — rendere attivo,
 * modificare, eliminare — e senza i campi che non gli appartengono. Titolo e sottotitolo lo dicono
 * invece di lasciarlo scoprire alla prima riga fuori posto.
 *
 * **Creare non passa più dal form secco, e i due ingressi sono due.** Chi crea il secondo titolare
 * ha lo stesso problema del primo giorno — gli servono comunque un punto di partenza e un mezzo
 * perché quel titolare serva a qualcosa — e un form che chiede il nome e chiude non glielo dice.
 * «Nuova azienda» e «Nuovo garage» aprono il percorso guidato, senza il cappello di benvenuto: la
 * specie è già scelta, quindi il primo passo chiede il solo nome. Il dialogo resta, e resta per la
 * **modifica**, che è dove logo, partita IVA e contatti si compilano.
 */
export function CompaniesPage() {
  const companies = useCompanies()
  const activeId = useActiveCompanyId()
  const [editing, setEditing] = useState<Company | null>(null)
  const [open, setOpen] = useState(false)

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
          <>
            <Link to={newOwnerLink('personal')} className="contents">
              <Button>
                <House size={16} /> Nuovo garage
              </Button>
            </Link>
            <Link to={newOwnerLink('business')} className="contents">
              <Button variant="primary">
                <Plus size={16} /> Nuova azienda
              </Button>
            </Link>
          </>
        }
      />

      {companies.length === 0 ? (
        <div className="flex-1 grid place-items-center">
          <EmptyState
            icon={<Building2 size={20} />}
            title="Nessun titolare"
            description="Crea il primo — un'azienda o il tuo garage — per iniziare a inserire mezzi e pianificare viaggi."
            action={
              <Link to={newOwnerLink('business')} className="contents">
                <Button variant="primary">
                  <Plus size={16} /> Comincia
                </Button>
              </Link>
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
