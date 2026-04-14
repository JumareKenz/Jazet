import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api, authApi } from '@/lib/api';

export interface DesignConfig {
  garmentType?: string;
  primaryFabric?: string;
  primaryColor?: string;
  secondaryFabric?: string | null;
  secondaryColor?: string | null;
  embroideryStyle?: string;
  embroideryPlacement?: string[];
  embroideryColor?: string;
  neckline?: string;
  sleeveStyle?: string;
  garmentLength?: string;
  liningColor?: string;
  monogram?: string | null;
  specialInstructions?: string | null;
  designComplete?: boolean;
}

export interface GarmentTemplate {
  id: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  imageUrl: string;
  options: Record<string, unknown>;
}

export interface SavedDesign {
  id: string;
  name?: string;
  designSource: 'CHAT' | 'QUIZ' | 'INSPIRATION' | 'MIXED';
  config: DesignConfig;
  garment: Pick<GarmentTemplate, 'id' | 'name' | 'slug' | 'basePrice' | 'imageUrl'>;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface DesignState {
  // Active design being built
  currentConfig: DesignConfig;
  currentGarmentId: string | null;
  designSource: 'CHAT' | 'QUIZ' | 'INSPIRATION' | 'MIXED';
  chatHistory: ChatMessage[];

  // Saved design (after persisting to backend)
  savedDesign: SavedDesign | null;

  // Catalog
  garments: GarmentTemplate[];
  isLoadingGarments: boolean;

  // My saved designs list
  designs: SavedDesign[];
  isLoading: boolean;
  error: string | null;

  // Actions
  updateConfig: (patch: Partial<DesignConfig>) => void;
  setGarment: (garmentId: string) => void;
  setDesignSource: (source: DesignState['designSource']) => void;
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
  resetDesign: () => void;
  setSavedDesign: (design: SavedDesign) => void;

  fetchGarments: () => Promise<void>;
  fetchDesigns: () => Promise<void>;
  saveDesign: (name?: string) => Promise<SavedDesign>;
  updateSavedDesign: (designId: string, patch: { config?: Partial<DesignConfig>; name?: string }) => Promise<void>;
  deleteDesign: (designId: string) => Promise<void>;
  loadDesign: (design: SavedDesign) => void;
}

export const useDesignStore = create<DesignState>()(
  persist(
    (set, get) => ({
      currentConfig: {},
      currentGarmentId: null,
      designSource: 'CHAT',
      chatHistory: [],
      savedDesign: null,
      garments: [],
      isLoadingGarments: false,
      designs: [],
      isLoading: false,
      error: null,

      updateConfig: (patch) =>
        set((s) => ({ currentConfig: { ...s.currentConfig, ...patch } })),

      setGarment: (garmentId) => set({ currentGarmentId: garmentId }),

      setDesignSource: (source) => set({ designSource: source }),

      addChatMessage: (msg) =>
        set((s) => ({ chatHistory: [...s.chatHistory, msg] })),

      clearChat: () => set({ chatHistory: [] }),

      resetDesign: () =>
        set({
          currentConfig: {},
          currentGarmentId: null,
          chatHistory: [],
          savedDesign: null,
          designSource: 'CHAT',
        }),

      setSavedDesign: (design) => set({ savedDesign: design }),

      fetchGarments: async () => {
        set({ isLoadingGarments: true });
        try {
          const res = await api.get<{ data: GarmentTemplate[] }>('/designs/garments');
          set({ garments: res.data.data, isLoadingGarments: false });
        } catch {
          set({ isLoadingGarments: false });
        }
      },

      fetchDesigns: async () => {
        set({ isLoading: true, error: null });
        try {
          const res = await api.get<{ data: SavedDesign[] }>('/designs');
          set({ designs: res.data.data, isLoading: false });
        } catch {
          set({ isLoading: false, error: 'Failed to load designs.' });
        }
      },

      saveDesign: async (name) => {
        const { currentConfig, currentGarmentId, designSource, chatHistory } = get();
        if (!currentGarmentId) throw new Error('No garment selected');

        const res = await api.post<{ data: SavedDesign }>('/designs', {
          garmentId: currentGarmentId,
          name,
          designSource,
          config: currentConfig,
          chatHistory,
        });

        const design = res.data.data;
        set((s) => ({
          savedDesign: design,
          designs: [design, ...s.designs],
        }));
        return design;
      },

      updateSavedDesign: async (designId, patch) => {
        const res = await api.put<{ data: SavedDesign }>(`/designs/${designId}`, patch);
        const updated = res.data.data;
        set((s) => ({
          savedDesign: s.savedDesign?.id === designId ? updated : s.savedDesign,
          designs: s.designs.map((d) => (d.id === designId ? updated : d)),
        }));
      },

      deleteDesign: async (designId) => {
        await api.delete(`/designs/${designId}`);
        set((s) => ({
          savedDesign: s.savedDesign?.id === designId ? null : s.savedDesign,
          designs: s.designs.filter((d) => d.id !== designId),
        }));
      },

      loadDesign: (design) =>
        set({
          currentConfig: design.config,
          currentGarmentId: design.garment.id,
          designSource: design.designSource,
          savedDesign: design,
        }),
    }),
    {
      name: 'jazet-design',
      partialize: (s) => ({
        currentConfig: s.currentConfig,
        currentGarmentId: s.currentGarmentId,
        designSource: s.designSource,
        chatHistory: s.chatHistory,
        savedDesign: s.savedDesign,
      }),
    },
  ),
);
