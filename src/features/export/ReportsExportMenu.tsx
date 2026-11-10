import { useMemo } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui'
import { useActiveCompany } from '@/app/data'
import { showError } from '@/app/errors'
import { downloadFile } from '@/lib/downloadFile'
import { activeCostItems } from '@/services/costs'
import { EXPORT_FORMATS } from '@/services/export/fileName'
import { reportCsvEntries, type ReportCsvSource } from './reportCsvs'

export interface ReportsExportMenuProps {
  /** I dati **già filtrati** dalla pagina: la stessa fonte dei grafici. */
  data: ReportCsvSource
}

/**
 * Il menu «Esporta» dei report: il rendiconto dei costi e i dati di ogni grafico in CSV.
 * Esporta ciò che la pagina sta mostrando — stesso periodo, stessi mezzi — e il nome del file
 * porta il periodo.
 */
export function ReportsExportMenu({ data }: ReportsExportMenuProps) {
  const company = useActiveCompany()
  const entries = useMemo(
    () => reportCsvEntries(data, activeCostItems(company?.kind ?? 'business')),
    [data, company?.kind],
  )

  const download = (id: string) => {
    const entry = entries.find((item) => item.id === id)
    if (!entry) return
    try {
      downloadFile(entry.csv, entry.fileName, EXPORT_FORMATS.csv.mimeType)
      toast.success(`Preparato «${entry.fileName}».`)
    } catch (error) {
      showError(error, 'Non è stato possibile esportare i dati.')
    }
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button title="Esporta i dati dei report in CSV">
          <Download size={15} />
          Esporta
          <ChevronDown size={14} className="text-subtle" />
        </Button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className="w-72 max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-surface shadow-[var(--shadow-lg)] p-1.5 z-40 data-[state=open]:animate-in"
        >
          <DropdownMenu.Label className="px-2 py-1.5 text-[13px] uppercase tracking-wide text-subtle font-medium">
            CSV del periodo mostrato
          </DropdownMenu.Label>
          {entries.map((entry) => (
            <DropdownMenu.Item
              key={entry.id}
              onSelect={() => download(entry.id)}
              className="w-full min-h-9 touch:min-h-11 px-2 py-1 rounded-lg flex items-center outline-none cursor-pointer text-[15px] transition-colors data-[highlighted]:bg-surface-3"
            >
              {entry.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
