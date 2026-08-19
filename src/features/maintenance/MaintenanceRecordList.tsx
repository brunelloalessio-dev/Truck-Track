import { Receipt } from 'lucide-react'
import { Card, EmptyState } from '@/components/ui'
import { MaintenanceRecordRow } from './MaintenanceRecordRow'
import type { MaintenanceRecord } from '@/entities/maintenance'
import type { SubjectIndex } from './subjects'

export interface MaintenanceRecordListProps {
  records: MaintenanceRecord[]
  /**
   * Con quale indice risolvere l'intestatario. **Assente = non si mostra**, ed è il caso della
   * vista per mezzo e per persona: lì l'intestatario è il titolo della pagina, e ripeterlo su ogni
   * riga sarebbe rumore.
   */
  subjects?: SubjectIndex
  onEdit?: (record: MaintenanceRecord) => void
  onRemove?: (record: MaintenanceRecord) => void
}

export function MaintenanceRecordList({
  records,
  subjects,
  onEdit,
  onRemove,
}: MaintenanceRecordListProps) {
  if (records.length === 0) {
    return (
      <EmptyState
        icon={<Receipt size={18} />}
        title="Nessuna voce registrata"
        description="Tagliandi, riparazioni, gomme e rinnovi compaiono qui, con importo e chilometri."
      />
    )
  }

  return (
    <Card className="overflow-hidden">
      {records.map((record) => (
        <MaintenanceRecordRow
          key={record.id}
          record={record}
          subjects={subjects}
          onEdit={onEdit}
          onRemove={onRemove}
        />
      ))}
    </Card>
  )
}
