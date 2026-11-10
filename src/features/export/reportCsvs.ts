import { exportFileName } from '@/services/export/fileName'
import { seriesToCsv, type SeriesColumn } from '@/services/export/chartSeriesCsv'
import type { ActiveCostItems } from '@/entities/pricing'
import type { ReportData } from '@/features/reports/useReportData'

/**
 * I dati che i report disegnano, **tali e quali**: `ReportData` è già filtrato per periodo e mezzi,
 * e un file che rileggesse l'archivio da sé darebbe numeri diversi dal grafico accanto — la regola
 * «un periodo, una fonte» di [D38]. Qui si scelgono solo le colonne.
 */
export type ReportCsvSource = Pick<
  ReportData,
  'monthly' | 'weekdays' | 'usage' | 'stops' | 'vehicleKm' | 'range'
>

export interface ReportCsvEntry {
  id: string
  label: string
  fileName: string
  csv: string
}

function entry<Row>(
  source: ReportCsvSource,
  id: string,
  label: string,
  columns: SeriesColumn<Row>[],
  rows: Row[],
): ReportCsvEntry {
  return {
    id,
    label,
    // Il periodo sta nel nome: lo stesso report su due intervalli non si sovrascrive.
    fileName: exportFileName({
      base: 'report',
      suffix: `${id} ${source.range.from} ${source.range.to}`,
      format: 'csv',
    }),
    csv: seriesToCsv(columns, rows),
  }
}

/**
 * Le voci del menu «Esporta» dei report: il rendiconto dei costi e i dati di ogni grafico.
 * **Le colonne seguono le voci che il titolare paga** ([D39]): un garage non ha la colonna
 * dell'autista, due colonne a zero direbbero che l'autista costa niente.
 *
 * Le unità sono quelle dei grafici — euro e chilometri, già arrotondati da chi li produce — con
 * l'unità nell'intestazione. Non sono incluse la mappa di calore e la sezione manutenzione, che
 * non sono un grafico a serie.
 */
export function reportCsvEntries(
  source: ReportCsvSource,
  activeItems: ActiveCostItems,
): ReportCsvEntry[] {
  const costColumns: SeriesColumn<ReportCsvSource['monthly'][number]>[] = [
    { header: 'Mese', value: (row) => row.month },
    { header: 'Viaggi', decimals: 0, value: (row) => row.viaggi },
    { header: 'Carburante ed energia (€)', value: (row) => row.carburante },
    { header: 'Pedaggi (€)', value: (row) => row.pedaggi },
    ...(activeItems.driverCost
      ? [{ header: 'Autista (€)', value: (row: ReportCsvSource['monthly'][number]) => row.autista }]
      : []),
    {
      header: activeItems.fixedCost ? 'Usura e costo fisso (€)' : 'Usura e manutenzione (€)',
      value: (row) => row.altro,
    },
    { header: 'Totale (€)', value: (row) => row.costo },
  ]

  return [
    entry(source, 'rendiconto-costi', 'Rendiconto costi per mese', costColumns, source.monthly),
    entry(
      source,
      'chilometri-mensili',
      'Chilometri percorsi per mese',
      [
        { header: 'Mese', value: (row) => row.month },
        { header: 'Distanza (km)', decimals: 1, value: (row) => row.km },
        { header: 'Viaggi', decimals: 0, value: (row) => row.viaggi },
      ],
      source.monthly,
    ),
    entry(
      source,
      'distribuzione-settimanale',
      'Distribuzione settimanale',
      [
        { header: 'Giorno', value: (row) => row.giorno },
        { header: 'Viaggi', decimals: 0, value: (row) => row.viaggi },
        { header: 'Distanza (km)', decimals: 1, value: (row) => row.km },
      ],
      source.weekdays,
    ),
    entry(
      source,
      'confronto-mezzi',
      'Confronto tra mezzi',
      [
        { header: 'Mezzo', value: (row) => row.vehicle.name },
        { header: 'Targa', value: (row) => row.vehicle.plate },
        { header: 'Viaggi', decimals: 0, value: (row) => row.trips },
        { header: 'Distanza (km)', decimals: 1, value: (row) => row.km },
        { header: 'Costo (€)', value: (row) => row.cost },
        { header: 'Costo per km (€)', decimals: 3, value: (row) => row.costPerKm },
        { header: 'Ore di guida', decimals: 1, value: (row) => row.hours },
        { header: 'Carburante (L)', decimals: 1, value: (row) => row.fuelLiters },
      ],
      source.usage.filter((row) => row.trips > 0), // come la tabella a video
    ),
    entry(
      source,
      'chilometri-per-mezzo',
      'Chilometri mensili per mezzo',
      [
        { header: 'Mese', value: (row) => row.month },
        ...source.vehicleKm.series.map(
          (series): SeriesColumn<ReportCsvSource['vehicleKm']['points'][number]> => ({
            header: `${series.name} (km)`,
            decimals: 1,
            value: (row) => row[series.id],
          }),
        ),
      ],
      source.vehicleKm.points,
    ),
    entry(
      source,
      'tappe-piu-visitate',
      'Tappe più visitate',
      [
        { header: 'Tappa', value: (row) => row.label },
        { header: 'Indirizzo', value: (row) => row.address },
        { header: 'Visite', decimals: 0, value: (row) => row.visite },
        { header: 'Costo dei viaggi (€)', value: (row) => row.costo },
      ],
      source.stops,
    ),
  ]
}
