import { useEffect, useRef, useState } from 'react'
import * as RadixDialog from '@radix-ui/react-dialog'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui'
import { Logo } from '@/components/Logo'
import { cn } from '@/lib/cn'
import { SidebarNav } from './SidebarNav'

/**
 * La navigazione su schermo stretto: un pannello che si apre sopra il contenuto.
 *
 * Sotto la soglia `tablet` una barra fissa da 228 px lascerebbe al contenuto 147 px su 375, che
 * non è poco spazio: è nessuno spazio. Qui la navigazione smette di occupare la pagina e ci si
 * mette sopra solo quando serve.
 *
 * A differenza di `ui/Dialog.tsx`, qui il `Dialog.Trigger` c'è davvero — è il pulsante che apre il
 * pannello — quindi il ritorno del focus alla chiusura è quello nativo di Radix e non serve
 * ricostruirlo a mano. Vale la pena saperlo: là quel ritorno ha richiesto un intervento non ovvio
 * proprio perché la finestra si apre da una prop e un trigger non esiste.
 */
export function SidebarPanel() {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)

  /*
   * Superata la soglia la barra fissa ricompare e il pulsante che apre il pannello sparisce: un
   * pannello lasciato aperto resterebbe sopra il contenuto, con il suo blocco dello scorrimento e
   * senza più il comando che lo ha aperto. Succede davvero, ruotando il telefono.
   *
   * La condizione non viene riscritta in JavaScript: si guarda il trigger, che è `tablet:hidden` e
   * quindi sa già da sé quando la soglia è superata — `offsetParent` è `null` solo quando un
   * elemento non è disegnato. Così la soglia resta scritta in un posto solo, nel tema, e non c'è
   * un 768 di qua che può divergere dal 768 di là.
   *
   * Si osserva la larghezza invece di ascoltare `matchMedia`: l'evento `change` di una media query
   * non viene consegnato quando la finestra è ridimensionata da un browser automatico, e una cosa
   * che non si può misurare non si può nemmeno dire che funzioni.
   */
  useEffect(() => {
    if (!open) return
    const trigger = triggerRef.current
    if (!trigger) return
    const closeIfTriggerIsGone = () => {
      if (!trigger.offsetParent) setOpen(false)
    }
    const observer = new ResizeObserver(closeIfTriggerIsGone)
    observer.observe(document.documentElement)
    return () => observer.disconnect()
  }, [open])

  return (
    <RadixDialog.Root open={open} onOpenChange={setOpen}>
      <RadixDialog.Trigger asChild>
        <Button
          ref={triggerRef}
          variant="ghost"
          size="icon"
          className="tablet:hidden"
          aria-label="Apri il menu"
        >
          <Menu size={18} />
        </Button>
      </RadixDialog.Trigger>

      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-[900] bg-black/60 backdrop-blur-[3px]" />

        <RadixDialog.Content
          // Un pannello di navigazione non ha una descrizione: la chiave presente e vuota è il
          // modo con cui Radix distingue «non ce n'è» da «non è ancora montata».
          aria-describedby={undefined}
          className={cn(
            'fixed inset-y-0 left-0 z-[900] w-[268px] max-w-[80vw]',
            'bg-surface border-r border-border flex flex-col',
            'data-[state=open]:animate-in-left',
          )}
        >
          <div className="h-14 flex items-center px-4 border-b border-border shrink-0">
            <Logo size={28} />
          </div>

          {/* Il nome della finestra non si vede — il marchio lo dice già a chi guarda — ma chi usa
              un lettore di schermo sente che cosa si è aperto invece di un contenitore anonimo. */}
          <RadixDialog.Title className="sr-only">Menu di navigazione</RadixDialog.Title>

          <SidebarNav onNavigate={() => setOpen(false)} />
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
