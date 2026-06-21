'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Merchant, Campaign, UserRole } from './types'
import type { Language } from './i18n'
import { merchants, campaigns as initialCampaigns } from './data'

export type Theme = 'dark' | 'light'

interface AppState {
  role: UserRole
  currentMerchant: Merchant
  delegatedMerchant: Merchant | null
  campaigns: Campaign[]
  toast: { message: string; type: 'success' | 'error' | 'info' } | null
  theme: Theme
  language: Language

  setRole: (role: UserRole) => void
  setMerchant: (merchant: Merchant) => void
  delegateTo: (merchant: Merchant) => void
  exitDelegation: () => void
  updateCampaign: (id: string, updates: Partial<Campaign>) => void
  addCampaign: (campaign: Campaign) => void
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void
  clearToast: () => void
  setTheme: (theme: Theme) => void
  setLanguage: (lang: Language) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      role: 'merchant',
      currentMerchant: merchants.sano,
      delegatedMerchant: null,
      campaigns: initialCampaigns,
      toast: null,
      theme: 'dark',
      language: 'ja',

      setRole: (role) => set({ role }),

      setMerchant: (merchant) => set({ currentMerchant: merchant }),

      delegateTo: (merchant) => set({
        delegatedMerchant: merchant,
        currentMerchant: merchant,
        role: 'merchant',
      }),

      exitDelegation: () => set((state) => ({
        delegatedMerchant: null,
        currentMerchant: merchants.sano,
        role: state.delegatedMerchant ? 'ecc' : state.role,
      })),

      updateCampaign: (id, updates) => set((state) => ({
        campaigns: state.campaigns.map((c) => c.id === id ? { ...c, ...updates } : c),
      })),

      addCampaign: (campaign) => set((state) => ({
        campaigns: [...state.campaigns, campaign],
      })),

      showToast: (message, type = 'success') => {
        set({ toast: { message, type } })
        setTimeout(() => get().clearToast(), 3500)
      },

      clearToast: () => set({ toast: null }),

      setTheme: (theme) => set({ theme }),

      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'prmm-next-prefs',
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        role: state.role,
      }),
    }
  )
)
