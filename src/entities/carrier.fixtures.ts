import type { Carrier, CarrierRateCard } from '@/entities/carrier'

/**
 * **Dati di prova, non un listino reale.** Lo Step 19 vieta che il listino del foglio entri nel
 * repository o nel seme dimostrativo: contiene i prezzi di un'azienda vera. Questi numeri sono
 * costruiti **all'indietro** dai soli valori che la fattura ha confermato e che lo step cita —
 * 390 kg in Toscana a 0,29 €/kg = 113,10 €; 550 kg in Puglia = 159,50 €; 201 kg che costano meno
 * di 200 (Toscana 58,29 contro 60, Puglia 64,32 contro 80). Il resto — la terza fascia toscana,
 * le voci accessorie, l'IVA, la Lombardia — è inventato, e lo è apposta.
 */

export function testCarrier(overrides: Partial<Carrier> = {}): Carrier {
  return {
    id: 'car_prova',
    companyId: 'co_prova',
    name: 'Vettore di prova',
    archivedAt: null,
    createdAt: '2026-01-05T08:00:00.000Z',
    updatedAt: '2026-01-05T08:00:00.000Z',
    ...overrides,
  }
}

export function testRateCard(overrides: Partial<CarrierRateCard> = {}): CarrierRateCard {
  return {
    id: 'crc_prova',
    carrierId: 'car_prova',
    validFrom: '2026-01-01',
    createdAt: '2026-01-05T08:00:00.000Z',
    flatRateMaxKg: 200,
    secondBandMaxKg: 500,
    fuelSurchargeRate: 0.1,
    ddtFee: 2,
    insurancePerKg: 0.01,
    cashOnDeliveryFee: 5,
    vatRate: 0.22,
    zones: [
      {
        id: 'toscana',
        name: 'Toscana',
        regions: ['Toscana'],
        flatRate: 60,
        secondBandPerKg: 0.29,
        overPerKg: 0.27,
      },
      {
        id: 'puglia',
        name: 'Puglia',
        regions: ['Puglia'],
        flatRate: 80,
        secondBandPerKg: 0.32,
        overPerKg: 0.29,
      },
      {
        // La zona senza forfait esiste davvero nel foglio: qui è la Lombardia, ed è inventata.
        id: 'nord',
        name: 'Nord',
        regions: ['Lombardia', 'Piemonte'],
        flatRate: null,
        secondBandPerKg: 0.2,
        overPerKg: 0.18,
      },
    ],
    ...overrides,
  }
}
