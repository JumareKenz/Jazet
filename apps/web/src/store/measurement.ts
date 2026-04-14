import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api, authApi } from '@/lib/api';
import type { RawMeasurements } from '@/services/measurement';

export type CaptureMethod = 'LIVE_SCAN' | 'PHOTO' | 'MANUAL';
export type Unit = 'cm' | 'in';

export interface MeasurementPassport extends RawMeasurements {
  id: string;
  userId: string;
  captureMethod: CaptureMethod;
  height: number;
  weight?: number;
  photoUrl?: string;
  updatedAt: string;
  familyProfiles: FamilyProfile[];
}

export interface FamilyProfile extends Partial<RawMeasurements> {
  id: string;
  name: string;
  relation: string;
  captureMethod: CaptureMethod;
  height?: number;
  weight?: number;
}

interface MeasurementState {
  passport: MeasurementPassport | null;
  unit: Unit;
  pendingMeasurements: (RawMeasurements & { height: number; weight?: number }) | null;
  pendingMethod: CaptureMethod | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setUnit: (unit: Unit) => void;
  setPending: (
    data: RawMeasurements & { height: number; weight?: number },
    method: CaptureMethod,
  ) => void;
  clearPending: () => void;
  fetchPassport: () => Promise<void>;
  savePassport: (
    data: RawMeasurements & { height: number; weight?: number; photoUrl?: string },
    method: CaptureMethod,
  ) => Promise<void>;
  updatePassport: (data: Partial<MeasurementPassport>) => Promise<void>;
  saveFamilyProfile: (data: Omit<FamilyProfile, 'id'> & { id?: string }) => Promise<void>;
  deleteFamilyProfile: (id: string) => Promise<void>;
}

export const useMeasurementStore = create<MeasurementState>()(
  persist(
    (set, get) => ({
      passport: null,
      unit: 'cm',
      pendingMeasurements: null,
      pendingMethod: null,
      isLoading: false,
      error: null,

      setUnit: (unit) => set({ unit }),

      setPending: (data, method) =>
        set({ pendingMeasurements: data, pendingMethod: method }),

      clearPending: () =>
        set({ pendingMeasurements: null, pendingMethod: null }),

      fetchPassport: async () => {
        set({ isLoading: true, error: null });
        try {
          const res = await api.get<{ data: MeasurementPassport | null }>('/measurements/me');
          set({ passport: res.data.data, isLoading: false });
        } catch {
          set({ isLoading: false, error: 'Failed to load measurements.' });
        }
      },

      savePassport: async (data, method) => {
        set({ isLoading: true, error: null });
        try {
          const res = await api.post<{ data: MeasurementPassport }>('/measurements', {
            ...data,
            captureMethod: method,
          });
          set({ passport: res.data.data, isLoading: false, pendingMeasurements: null, pendingMethod: null });
        } catch {
          set({ isLoading: false, error: 'Failed to save measurements.' });
          throw new Error('SAVE_FAILED');
        }
      },

      updatePassport: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const res = await api.put<{ data: MeasurementPassport }>('/measurements/me', data);
          set({ passport: res.data.data, isLoading: false });
        } catch {
          set({ isLoading: false, error: 'Failed to update measurements.' });
          throw new Error('UPDATE_FAILED');
        }
      },

      saveFamilyProfile: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const res = await api.post<{ data: FamilyProfile }>('/measurements/family', data);
          const profile = res.data.data;
          const passport = get().passport;
          if (passport) {
            const existing = passport.familyProfiles.findIndex((p) => p.id === profile.id);
            const profiles =
              existing >= 0
                ? passport.familyProfiles.map((p) => (p.id === profile.id ? profile : p))
                : [...passport.familyProfiles, profile];
            set({ passport: { ...passport, familyProfiles: profiles }, isLoading: false });
          } else {
            set({ isLoading: false });
          }
        } catch {
          set({ isLoading: false, error: 'Failed to save family profile.' });
          throw new Error('SAVE_FAILED');
        }
      },

      deleteFamilyProfile: async (id) => {
        set({ isLoading: true, error: null });
        try {
          await api.delete(`/measurements/family/${id}`);
          const passport = get().passport;
          if (passport) {
            set({
              passport: {
                ...passport,
                familyProfiles: passport.familyProfiles.filter((p) => p.id !== id),
              },
              isLoading: false,
            });
          } else {
            set({ isLoading: false });
          }
        } catch {
          set({ isLoading: false, error: 'Failed to delete family profile.' });
          throw new Error('DELETE_FAILED');
        }
      },
    }),
    {
      name: 'jazet-measurements',
      partialize: (state) => ({ unit: state.unit }),
    },
  ),
);
