import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, Download } from 'lucide-react'
import { Button } from '@/components/ui'
import { CostSummaryPrint } from './CostSummaryPrint'
import { PrintPortal } from './PrintPortal'
import { ShareLinksDialog } from './ShareLinksDialog'
import { TripSheetPrint } from './TripSheetPrint'
import { exportAvailability } from './exportItems'
import { EXPORT_MENU } from './exportMenuModel'
import { useExportData } from './useExportData'
import { useExportRunner } from './useExportRunner'

export interface ExportMenuProps {
  tripId: string
}

/**
 * Il menu «Esporta» di un viaggio: file, collegamenti, appunti e stampa.
 *
 * **Una voce senza dati resta nel menu, spenta e con il motivo scritto sotto**: sparire senza dire
 * perché sembra un menu rotto, e restare accesa produce un file vuoto. Il motivo lo decide
 * `exportAvailability`, che è puro e collaudato.
 */
export function ExportMenu({ tripId }: ExportMenuProps) {
  const base = useExportData(tripId)
  const runner = useExportRunner(base)
  const availability = base ? exportAvailability(base) : undefined

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild disabled={!base}>
          <Button title="Esporta il viaggio">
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
            className="w-72 max-w-[calc(100vw-1rem)] max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-xl border border-border bg-surface shadow-[var(--shadow-lg)] p-1.5 z-40 data-[state=open]:animate-in"
          >
            {EXPORT_MENU.map((group, index) => (
              <div key={group.label}>
                {index > 0 && <DropdownMenu.Separator className="my-1 h-px bg-border" />}
                <DropdownMenu.Label className="px-2 py-1.5 text-[13px] uppercase tracking-wide text-subtle font-medium">
                  {group.label}
                </DropdownMenu.Label>
                {group.entries.map((entry) => {
                  const reason = availability?.[entry.id] ?? null
                  return (
                    <DropdownMenu.Item
                      key={entry.id}
                      disabled={reason !== null}
                      onSelect={() => runner.run(entry.id)}
                      className="w-full min-h-9 touch:min-h-11 px-2 py-1 rounded-lg flex flex-col justify-center outline-none cursor-pointer transition-colors data-[highlighted]:bg-surface-3 data-[disabled]:cursor-default data-[disabled]:opacity-60"
                    >
                      <span className="text-[15px]">{entry.label}</span>
                      {reason !== null && <span className="text-[13px] text-subtle">{reason}</span>}
                    </DropdownMenu.Item>
                  )
                })}
              </div>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {base && runner.share !== null && (
        <ShareLinksDialog open onClose={runner.closeShare} kind={runner.share} base={base} />
      )}

      {runner.printJob && (
        <PrintPortal onDone={runner.closePrint}>
          {runner.printJob.kind === 'tripSheet' ? (
            <TripSheetPrint input={runner.printJob.input} />
          ) : (
            <CostSummaryPrint input={runner.printJob.input} />
          )}
        </PrintPortal>
      )}
    </>
  )
}
