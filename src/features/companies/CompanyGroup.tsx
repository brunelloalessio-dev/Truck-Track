import { CompanyCard } from './CompanyCard'
import type { Company } from '@/entities/company'

export interface CompanyGroupProps {
  title: string
  companies: Company[]
  activeId?: string
  onEdit: (company: Company) => void
}

/**
 * Un gruppo di titolari con la sua intestazione — «Aziende» oppure «Personale».
 *
 * **Un gruppo vuoto non si disegna**, come nel selettore in alto: la stessa regola nei due posti in
 * cui i titolari si elencano, altrimenti chi non ha garage legge un titolo sopra il vuoto.
 *
 * La griglia usa i **290 px** della regola di progetto e non i 320 px che questa pagina portava da
 * sola: a 375 px il `min(290px,100%)` non cambia niente — è il `100%` a vincere in entrambi i casi
 * — ma fra i 580 e i 640 px la pagina passa a due colonne come `FleetPage` e `DriversPage` invece
 * di restarne a una. Tre pagine a schede con tre soglie diverse erano tre pagine che si comportano
 * diversamente senza che nessuno l'avesse deciso.
 */
export function CompanyGroup({ title, companies, activeId, onEdit }: CompanyGroupProps) {
  if (companies.length === 0) return null

  return (
    <section>
      <h2 className="text-[19px] font-semibold text-fg tracking-tight mb-3">{title}</h2>
      <div className="grid gap-3 content-start grid-cols-[repeat(auto-fill,minmax(min(290px,100%),1fr))]">
        {companies.map((company) => (
          <CompanyCard
            key={company.id}
            company={company}
            isActive={company.id === activeId}
            onEdit={() => onEdit(company)}
          />
        ))}
      </div>
    </section>
  )
}
