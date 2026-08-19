import { create } from 'zustand'

interface UiState {
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  selectedStopId: string | null
  setSelectedStopId: (id: string | null) => void
  /**
   * Il riepilogo del viaggio è aperto nel pianificatore.
   *
   * Sta qui e non dentro il componente per un motivo solo: deve sopravvivere al passaggio da un
   * viaggio all'altro, che smonta il pannello. È una preferenza di impaginazione come
   * `sidebarCollapsed`, non un dato: nessuna delle due va in Dexie, quindi nessuna finisce nel file
   * di backup.
   *
   * Chiuso di default, perché su una finestra bassa il riepilogo aperto lasciava all'elenco delle
   * tappe 86 px su 608 — è la misura da cui nasce il blocco 6 bis.
   */
  plannerSummaryOpen: boolean
  togglePlannerSummary: () => void
}

export const useUi = create<UiState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  selectedStopId: null,
  setSelectedStopId: (id) => set({ selectedStopId: id }),
  plannerSummaryOpen: false,
  togglePlannerSummary: () => set((s) => ({ plannerSummaryOpen: !s.plannerSummaryOpen })),
}))
