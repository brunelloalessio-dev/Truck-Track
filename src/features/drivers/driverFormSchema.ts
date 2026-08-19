import { z } from 'zod'
import { driverSchema } from '@/entities/maintenanceSchemas'

/**
 * Schema del form della rubrica: parte da quello di dominio e ne riscrive i messaggi, come già fa
 * il form del mezzo. I vincoli restano gli stessi — è lo stesso schema, non una seconda copia che
 * può divergere — ma qui si rivolgono a chi sta compilando.
 */
export const driverDraftSchema = driverSchema
  // `archivedAt` esce come sul mezzo: l'archiviazione è un gesto proprio con la sua conferma, non
  // una casella di un form.
  .omit({ id: true, companyId: true, createdAt: true, updatedAt: true, archivedAt: true })
  .extend({
    name: z.string().trim().min(1, 'Il nome è obbligatorio'),
    phone: z.string().optional(),
    email: z.string().optional(),
    licenceNumber: z.string().optional(),
    notes: z.string().optional(),
  })

export type DriverDraft = z.infer<typeof driverDraftSchema>
