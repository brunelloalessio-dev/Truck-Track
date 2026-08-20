import { newId, nowIso } from '@/lib/id'
import type { Driver, MaintenanceRecord, MaintenanceSchedule } from '@/entities/maintenance'
import type { Vehicle } from '@/entities/types'
import type { Company } from '@/entities/company'
/**
 * Interventi e scadenze dimostrativi, sugli stessi otto mesi dei viaggi.
 *
 * **Uno stato va visto pieno per essere giudicato**, ed è il motivo per cui questi dati non sono
 * tutti «a posto»: ci sono scadenze già passate, scadenze che cadono fra pochi giorni, scadenze di
 * **persone** senza nessun mezzo coinvolto, una scadenza dell'azienda, e una scadenza a chilometri
 * che nessuna data sa esprimere. Sono le cinque cose che il riquadro delle incombenze e i filtri
 * esistono per distinguere: dati tutti verdi mostrerebbero un'interfaccia che non si può giudicare.
 *
 * Sta in un file proprio e non in `seed.ts` per la stessa ragione di `seedCatalog.ts`: quello è
 * procedura — un ordine di scritture da rispettare — questo è materiale.
 */

const DAY_MS = 86_400_000

/** Un giorno solo, come lo scrivono le scadenze: senza parte oraria. */
function dayFromNow(offsetDays: number): string {
  return new Date(Date.now() + offsetDays * DAY_MS).toISOString().slice(0, 10)
}

export interface MaintenanceSeed {
  records: MaintenanceRecord[]
  schedules: MaintenanceSchedule[]
}

export function buildMaintenance(input: {
  companies: Company[]
  vehicles: Vehicle[]
  drivers: Driver[]
  random: () => number
}): MaintenanceSeed {
  const { companies, vehicles, drivers, random } = input
  const now = nowIso()
  const records: MaintenanceRecord[] = []
  const schedules: MaintenanceSchedule[] = []

  const record = (row: Omit<MaintenanceRecord, 'id' | 'createdAt'>) => {
    records.push({ ...row, id: newId('mrec'), createdAt: now })
  }
  const schedule = (row: Omit<MaintenanceSchedule, 'id' | 'createdAt' | 'updatedAt'>) => {
    schedules.push({ ...row, id: newId('msch'), createdAt: now, updatedAt: now })
  }

  vehicles.forEach((vehicle, index) => {
    const base = {
      companyId: vehicle.companyId,
      subjectKind: 'vehicle' as const,
      subjectId: vehicle.id,
    }

    /*
     * Revisione e assicurazione su ogni mezzo: sono le due che prima vivevano come campi sul
     * mezzo, e continuare a vederle è il modo in cui la migrazione si riconosce a colpo d'occhio.
     * Il primo mezzo di ciascuna flotta le ha **già scadute**, così lo stato peggiore non richiede
     * di aspettare il calendario per comparire.
     */
    const overdue = index === 0 || index === 5
    schedule({
      ...base,
      typeId: 'revision',
      dueDate: dayFromNow(overdue ? -18 : 40 + Math.floor(random() * 300)),
      recurrence: { months: 12 },
      expectedAmount: 120,
    })
    schedule({
      ...base,
      typeId: 'insurance',
      // Una in scadenza entro il mese su un mezzo ogni tre: è lo stato intermedio, quello che il
      // riquadro delle incombenze esiste per mostrare prima che diventi il primo.
      dueDate: dayFromNow(index % 3 === 1 ? 12 : 60 + Math.floor(random() * 280)),
      recurrence: { months: 12 },
      expectedAmount: 900 + Math.round(random() * 1800),
    })
    schedule({
      ...base,
      typeId: 'road_tax',
      dueDate: dayFromNow(25 + Math.floor(random() * 320)),
      recurrence: { months: 12 },
      expectedAmount: 300 + Math.round(random() * 600),
    })

    /*
     * Il tagliando è la specie **a chilometri**, e va vista almeno una volta: non ha una data, ha
     * un odometro, e l'interfaccia deve dirlo come stima invece che fingere una scadenza certa.
     */
    schedule({
      ...base,
      typeId: 'service',
      dueOdometerKm:
        vehicle.odometerKm + (index % 4 === 0 ? 900 : 12_000 + Math.round(random() * 18_000)),
      recurrence: { km: 30_000 },
      expectedAmount: 400,
    })

    // Uno storico plausibile: un tagliando qualche mese fa, e una riparazione su una parte dei
    // mezzi. Gli importi sono quelli che chi possiede un mezzo riconosce.
    record({
      ...base,
      typeId: 'service',
      date: dayFromNow(-40 - Math.floor(random() * 200)),
      description: 'Tagliando ordinario',
      amount: 320 + Math.round(random() * 380),
      supplier: 'Officina Zanella',
      odometerKm: Math.max(0, vehicle.odometerKm - 15_000 - Math.round(random() * 20_000)),
    })
    if (random() < 0.6) {
      record({
        ...base,
        typeId: 'repair',
        date: dayFromNow(-15 - Math.floor(random() * 180)),
        description: ['Sostituzione frizione', 'Impianto frenante', 'Alternatore'][
          Math.floor(random() * 3)
        ],
        amount: 260 + Math.round(random() * 1400),
        supplier: 'Autofficina Baldan',
        odometerKm: Math.max(0, vehicle.odometerKm - Math.round(random() * 12_000)),
      })
    }
    if (random() < 0.45) {
      record({
        ...base,
        typeId: 'tires',
        date: dayFromNow(-60 - Math.floor(random() * 150)),
        description: 'Cambio gomme',
        amount: 400 + Math.round(random() * 2200),
        supplier: 'Gommista Pozzan',
        odometerKm: Math.max(0, vehicle.odometerKm - Math.round(random() * 30_000)),
      })
    }
  })

  /*
   * **Le scadenze delle persone**, che sono la novità del criterio di D25 e la sola parte di questo
   * modello che nessun mezzo giustifica. Senza almeno una, la rubrica resterebbe un'anagrafica
   * senza scopo visibile — e il caso «che cosa scade fra le persone» non si potrebbe nemmeno provare.
   */
  drivers.forEach((driver, index) => {
    const base = {
      companyId: driver.companyId,
      subjectKind: 'driver' as const,
      subjectId: driver.id,
    }
    schedule({
      ...base,
      typeId: 'driving_licence',
      // La seconda persona ha la patente **scaduta**: un autista senza patente valida ferma il
      // mezzo esattamente come una revisione scaduta, ed è il caso che il criterio esiste per
      // portare dentro.
      dueDate: dayFromNow(index === 1 ? -9 : 200 + Math.floor(random() * 900)),
      recurrence: { months: 60 },
    })
    schedule({
      ...base,
      typeId: 'cqc',
      dueDate: dayFromNow(index === 3 ? 21 : 150 + Math.floor(random() * 800)),
      recurrence: { months: 60 },
    })
    if (index % 2 === 0) {
      schedule({
        ...base,
        typeId: 'medical_exam',
        dueDate: dayFromNow(45 + Math.floor(random() * 500)),
        recurrence: { months: 24 },
        expectedAmount: 80,
      })
      record({
        ...base,
        typeId: 'medical_exam',
        date: dayFromNow(-300 - Math.floor(random() * 200)),
        description: 'Visita medica di idoneità',
        // Nessun importo: è il caso che il modello ammette apposta — una CQC rinnovata è una
        // scadenza chiusa anche senza uno scontrino, e il verbo non è «saldare».
        supplier: 'Medicina del lavoro',
      })
    }
  })

  /*
   * **L'azienda come intestatario esiste, ma è stretta**: solo le documentazioni legate alla
   * circolazione. Due righe e non una categoria di comodo dove far finire ciò che non si sa dove
   * mettere — è il confine che impedisce allo strumento di diventare un gestionale di contabilità.
   */
  for (const company of companies) {
    schedule({
      companyId: company.id,
      subjectKind: 'company',
      subjectId: company.id,
      typeId: 'community_licence',
      dueDate: dayFromNow(400 + Math.floor(random() * 2000)),
      recurrence: { months: 120 },
    })
    schedule({
      companyId: company.id,
      subjectKind: 'company',
      subjectId: company.id,
      typeId: 'transport_register',
      dueDate: dayFromNow(70 + Math.floor(random() * 250)),
      recurrence: { months: 12 },
      expectedAmount: 150,
    })
  }

  return { records, schedules }
}
