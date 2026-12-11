import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_CHAIR_CONFIGURATION, readSharedConfiguration } from './chairConfiguration.js';

const sharedConfiguration = typeof window === 'undefined'
  ? null
  : readSharedConfiguration(window.location.href);

export const useConfigStore = create(
  persist(
    (set) => ({
      ...DEFAULT_CHAIR_CONFIGURATION,
      ...sharedConfiguration,
      
      isHighContrast: false, // Para el modo alto contraste
      isExploded: false,     // Para la vista explosionada
      showSpecs: false,      // Para el panel de especificaciones
      activeHotspot: null,   // Para el panel del hotspot (null o { title, text })

      // Acciones existentes
      setVariant: (variant) => set({ variant }),
      setColorTela: (color) => set({ colorTela: color }),
      setMaterialPatas: (material) => set({ materialPatas: material }),
      setAcabado: (acabado) => set({ acabado }),

      // NUEVAS ACCIONES
      toggleHighContrast: () => set((state) => ({ isHighContrast: !state.isHighContrast })),
      toggleExploded: () => set((state) => ({ isExploded: !state.isExploded })),
      toggleSpecs: (show) => set({ showSpecs: show }),
      setActiveHotspot: (hotspot) => set({ activeHotspot: hotspot }),
    }),
    {
      name: 'config-silla-storage',
      merge: (saved, state) => ({
        ...state,
        ...saved,
        ...(sharedConfiguration && { ...DEFAULT_CHAIR_CONFIGURATION, ...sharedConfiguration }),
      }),
    }
  )
);
