import { describe, expect, it } from 'vitest'
import { escapeXml, indentLines, xmlText } from './xml'
import { parseXml } from './xmlTestHelpers'

describe('escapeXml', () => {
  it('sostituisce le cinque entità e lascia in pace accenti e simboli', () => {
    expect(escapeXml(`Perché "L'Angolo" & C. <1>`)).toBe(
      'Perché &quot;L&apos;Angolo&quot; &amp; C. &lt;1&gt;',
    )
  })

  it('toglie i caratteri che XML 1.0 vieta anche come entità, e tiene tab e a capo', () => {
    // U+0000, U+0008, U+000B, U+001F e U+FFFE non possono comparire in un documento ben formato.
    expect(escapeXml('a\u0000b\u0008c\u000Bd\u001Fe￾f')).toBe('abcdef')
    expect(escapeXml('a\tb\nc\rd')).toBe('a\tb\nc\rd')
  })

  it('tiene una coppia surrogata intera e toglie una sostituzione isolata', () => {
    expect(escapeXml('Consegna 🚚 ok')).toBe('Consegna 🚚 ok')
    expect(escapeXml('x\uD83Dy')).toBe('xy')
    expect(escapeXml('x\uDE9Ay')).toBe('xy')
  })

  it('produce un documento che un parser XML accetta, qualunque cosa contenga il testo', () => {
    const hostile = `<![CDATA[ x ]]> & &amp; "'" 🚚`
    const doc = parseXml(`<r>${xmlText('n', hostile)}</r>`)
    // Dopo il giro di escape e di lettura, il testo è identico all'originale: nessuna entità
    // «doppia», nessun `CDATA` interpretato.
    expect(doc.getElementsByTagName('n')[0].textContent).toBe(hostile)
    // Con i caratteri illegali dentro, il documento resta ben formato.
    expect(() => parseXml(`<r>${xmlText('n', `a\u0000b￿c`)}</r>`)).not.toThrow()
  })

  it('il parser rifiuta davvero un XML malformato — il controllo dei test non è un sì automatico', () => {
    expect(() => parseXml('<r>a & b</r>')).toThrow(/non ben formato/)
  })
})

describe('xmlText e indentLines', () => {
  it("passa sempre il contenuto dall'escape, anche per un attributo dichiarato a parte", () => {
    expect(xmlText('name', 'A & B')).toBe('<name>A &amp; B</name>')
    expect(xmlText('wpt', 'x', ' lat="1"')).toBe('<wpt lat="1">x</wpt>')
  })

  it('indenta di due spazi per livello', () => {
    expect(indentLines(['a', 'b'], 2)).toEqual(['    a', '    b'])
  })
})
