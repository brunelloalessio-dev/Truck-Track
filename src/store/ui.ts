import { create } from 'zustand'

interface UiState {
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  selectedStopId: string | null
  setSelectedStopId: (id: string | null) => void
}

export const useUi = create<UiState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  selectedStopId: null,
  setSelectedStopId: (id) => set({ selectedStopId: id }),
}))
