import { FUEL_LABELS, POWERTRAIN_LABELS, vehicleType } from '@/entities/vehicleTypes'
import { num } from '@/lib/format'
import type { Vehicle } from '@/entities/types'

interface Row {
  label: string
  value: string
}

export interface VehicleSpecListProps {
  vehicle: Vehicle
  /** Il nome di chi guida, risolto dalla rubrica: vedi `VehicleCard`. */
  driverName?: string
}

export function VehicleSpecList({ vehicle, driverName }: VehicleSpecListProps) {
  const type = vehicleType(vehicle.typeId)

  // La riga dei bancali compare **solo se il mezzo li dichiara**: un «—» al suo posto direbbe
  // «zero posti» a chi legge in fretta, e su un mezzo che i bancali non li conta è una risposta
  // sbagliata a una domanda che nessuno ha fatto — [D24].
  const palletRow: Row[] =
    vehicle.capacityPallets === undefined
      ? []
      : [{ label: 'Bancali', value: `${num(vehicle.capacityPallets)} posti` }]

  /*
   * **Le righe dei consumi seguono la motorizzazione.** Mostrare «km/l» su un mezzo elettrico, o
   * un serbatoio su chi non ce l'ha, sarebbe un numero vero al posto sbagliato: chi legge una
   * scheda tecnica si fida di quello che c'è scritto. Il plug-in le vuole tutte, ed è l'unico.
   */
  const burnsFuel = vehicle.powertrain !== 'electric'
  const takesCharge = vehicle.powertrain === 'electric' || vehicle.powertrain === 'plugin_hybrid'
  const energyRows: Row[] = [
    ...(burnsFuel
      ? [
          { label: 'Carburante', value: FUEL_LABELS[vehicle.fuelType] },
          { label: 'Consumo termico', value: `${num(vehicle.consumptionKmPerL, 1)} km/l` },
          { label: 'Serbatoio', value: `${num(vehicle.tankLiters)} l` },
          {
            label: 'Autonomia a carburante',
            value: `${num(vehicle.tankLiters * vehicle.consumptionKmPerL)} km`,
          },
        ]
      : []),
    ...(takesCharge && vehicle.consumptionKwhPer100Km !== undefined
      ? [
          {
            label: 'Consumo elettrico',
            value: `${num(vehicle.consumptionKwhPer100Km, 1)} kWh/100 km`,
          },
        ]
      : []),
    ...(vehicle.powertrain === 'plugin_hybrid' && vehicle.electricRangeKm !== undefined
      ? [{ label: 'Autonomia elettrica', value: `${num(vehicle.electricRangeKm)} km` }]
      : []),
  ]

  const groups: { title: string; rows: Row[] }[] = [
    {
      title: 'Identità',
      rows: [
        { label: 'Tipologia', value: type.label },
        { label: 'Marca e modello', value: `${vehicle.brand} ${vehicle.model}`.trim() || '—' },
        { label: 'Anno', value: vehicle.year ? String(vehicle.year) : '—' },
        { label: 'Targa', value: vehicle.plate || '—' },
        { label: 'Autista', value: driverName || '—' },
        { label: 'Chilometri', value: `${num(vehicle.odometerKm)} km` },
      ],
    },
    {
      title: 'Ingombri e pesi',
      rows: [
        { label: 'Lunghezza', value: `${num(vehicle.lengthM, 2)} m` },
        { label: 'Larghezza', value: `${num(vehicle.widthM, 2)} m` },
        { label: 'Altezza', value: `${num(vehicle.heightM, 2)} m` },
        { label: 'Massa complessiva', value: `${num(vehicle.grossWeightT, 1)} t` },
        { label: 'Assi', value: String(vehicle.axles) },
        { label: 'Merci pericolose', value: vehicle.hazmat ? 'Abilitato' : 'Non abilitato' },
      ],
    },
    {
      title: 'Carico e consumi',
      rows: [
        { label: 'Portata', value: `${num(vehicle.capacityKg)} kg` },
        { label: 'Volume', value: `${num(vehicle.capacityM3, 1)} m³` },
        ...palletRow,
        { label: 'Motorizzazione', value: POWERTRAIN_LABELS[vehicle.powertrain] },
        ...energyRows,
      ],
    },
    {
      title: 'Costi',
      rows: [
        { label: 'Costo extra al km', value: `${num(vehicle.costPerKmExtra, 2)} €/km` },
        { label: 'Costo fisso per viaggio', value: `${num(vehicle.fixedCostPerTrip, 2)} €` },
        { label: 'Costo autista', value: `${num(vehicle.driverCostPerHour, 2)} €/h` },
        {
          label: 'Profilo di calcolo',
          value: type.routingProfile === 'driving-hgv' ? 'Mezzo pesante' : 'Veicolo leggero',
        },
      ],
    },
  ]

  return (
    <div className="grid gap-4 tablet:grid-cols-2">
      {groups.map((group) => (
        <div key={group.title} className="rounded-xl border border-border bg-surface p-4">
          <p className="text-[13px] uppercase tracking-wide text-subtle font-medium mb-3">
            {group.title}
          </p>
          <dl className="space-y-2">
            {group.rows.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-3 text-[15px]"
              >
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-fg font-medium tnum text-right">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
