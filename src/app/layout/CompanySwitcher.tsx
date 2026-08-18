import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useActiveCompanyId, useCompanies } from '@/app/data'
import { settingsRepo } from '@/db/repositories'

export function CompanySwitcher() {
  const companies = useCompanies()
  const activeId = useActiveCompanyId()
  const [open, setOpen] = useState(false)
  const active = companies.find((company) => company.id === activeId)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        className="h-9 pl-2 pr-2.5 rounded-lg flex items-center gap-2.5 border border-border bg-surface-2 hover:border-border-strong transition-colors"
      >
        <span
          className="h-6 w-6 rounded-md grid place-items-center text-[11px] font-bold text-white shrink-0"
          style={{ background: active?.color ?? 'var(--accent)' }}
        >
          {active?.name.slice(0, 1).toUpperCase() ?? '?'}
        </span>
        <span className="text-[13px] font-medium max-w-44 truncate">
          {active?.name ?? 'Nessuna azienda'}
        </span>
        <ChevronDown size={14} className="text-subtle" />
      </button>

      {open && (
        <div className="absolute left-0 top-11 w-64 rounded-xl border border-border bg-surface shadow-[var(--shadow-lg)] p-1.5 z-40 animate-in">
          <p className="px-2 py-1.5 text-[11px] uppercase tracking-wide text-subtle font-medium">
            Aziende
          </p>
          {companies.map((company) => (
            <button
              key={company.id}
              type="button"
              onMouseDown={() => void settingsRepo.update({ activeCompanyId: company.id })}
              className="w-full h-9 px-2 rounded-lg flex items-center gap-2.5 hover:bg-surface-3 transition-colors"
            >
              <span
                className="h-5 w-5 rounded grid place-items-center text-[10px] font-bold text-white shrink-0"
                style={{ background: company.color }}
              >
                {company.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-[13px] truncate flex-1 text-left">{company.name}</span>
              {company.id === activeId && <Check size={14} className="text-accent shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
