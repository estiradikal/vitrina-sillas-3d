import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useConfigStore = create(
  persist(
    (set) => ({
      colorTela: '#a0a0a0',
      materialPatas: 'Metal',
      
      isHighContrast: false, // Para el modo alto contraste
      isExploded: false,     // Para la vista explosionada
      showSpecs: false,      // Para el panel de especificaciones
      activeHotspot: null,   // Para el panel del hotspot (null o { title, text })

      // Acciones existentes
      setColorTela: (color) => set({ colorTela: color }),
      setMaterialPatas: (material) => set({ materialPatas: material }),

      // NUEVAS ACCIONES
      toggleHighContrast: () => set((state) => ({ isHighContrast: !state.isHighContrast })),
      toggleExploded: () => set((state) => ({ isExploded: !state.isExploded })),
      toggleSpecs: (show) => set({ showSpecs: show }),
      setActiveHotspot: (hotspot) => set({ activeHotspot: hotspot }),
    }),
    {
      name: 'config-silla-storage',
    }
  )
);