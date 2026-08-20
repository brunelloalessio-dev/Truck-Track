import { describe, expect, it } from 'vitest'
import { pickActiveCompanyId } from './activeCompany'
import type { Company } from '@/entities/company'

/**
 * L'ordine di preferenza del ripiego, che è la parte che è già stata sbagliata una volta: prima del
 * blocco 9 era `companies[0]`, e siccome l'elenco arriva ordinato per **nome**, un garage chiamato
 * «Auto di casa» diventava il titolare attivo di ogni schermata — [D39].
 */

function company(id: string, kind: Company['kind']): Pick<Company, 'id' | 'kind'> {
  return { id, kind }
}

const GARAGE = company('co_garage', 'personal')
const AZIENDA = company('co_azienda', 'business')

describe('pickActiveCompanyId', () => {
  it('rispetta la scelta esplicita quando il titolare esiste ancora', () => {
    expect(pickActiveCompanyId({ activeCompanyId: 'co_garage' }, [GARAGE, AZIENDA])).toBe(
      'co_garage',
    )
  })

  it('ignora una scelta che punta a un titolare cancellato', () => {
    expect(pickActiveCompanyId({ activeCompanyId: 'co_sparita' }, [GARAGE, AZIENDA])).toBe(
      'co_azienda',
    )
  })

  it('senza scelta preferisce un’azienda al garage, anche se il garage viene prima', () => {
    // L'ordine dell'elenco è quello vero: `companyRepo.list()` ordina per nome, e «Auto di casa»
    // precede «Trasporti Rossi». È esattamente il caso che la preferenza esiste per coprire.
    expect(pickActiveCompanyId({}, [GARAGE, AZIENDA])).toBe('co_azienda')
  })

  it('sceglie il garage quando non ci sono aziende', () => {
    // Chi usa l'applicazione solo per i propri mezzi è un caso legittimo, non una configurazione
    // a metà: il ripiego è un ordine di preferenza, non un divieto.
    expect(pickActiveCompanyId({}, [GARAGE])).toBe('co_garage')
  })

  it('restituisce nulla su un archivio senza titolari', () => {
    expect(pickActiveCompanyId({}, [])).toBeUndefined()
  })
})
