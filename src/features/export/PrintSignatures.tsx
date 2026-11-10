const LINE_CLASS = 'border-b border-black h-10'

/** Lo spazio per le firme in fondo a un foglio: due righe da riempire a penna. */
export function PrintSignatures() {
  return (
    <div className="print-avoid-break mt-8 grid grid-cols-2 gap-8 text-[13px]">
      <div>
        <div className={LINE_CLASS} />
        <p className="mt-1">Firma dell&apos;autista</p>
      </div>
      <div>
        <div className={LINE_CLASS} />
        <p className="mt-1">Firma del responsabile</p>
      </div>
    </div>
  )
}
