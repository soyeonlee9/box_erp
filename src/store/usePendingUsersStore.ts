import { create } from 'zustand'
import { createClient } from '@/lib/supabase/client'
import { SystemRole } from '@/types/Account'

export interface Profile {
    id: string
    email: string
    full_name: string
    role: SystemRole
    company_name: string | null
    approval_status: 'PENDING' | 'APPROVED' | 'REJECTED'
    created_at: string
}

interface PendingUsersStore {
    pendingUsers: Profile[]
    isLoading: boolean
    error: string | null
    fetchPendingUsers: () => Promise<void>
    approveUser: (id: string) => Promise<void>
    rejectUser: (id: string) => Promise<void>
}

export const usePendingUsersStore = create<PendingUsersStore>((set, get) => ({
    pendingUsers: [],
    isLoading: false,
    error: null,

    fetchPendingUsers: async () => {
        set({ isLoading: true, error: null })
        try {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('approval_status', 'PENDING')
                .order('created_at', { ascending: false })

            if (error) throw error
            set({ pendingUsers: data as Profile[] })
        } catch (error: any) {
            set({ error: error.message })
        } finally {
            set({ isLoading: false })
        }
    },

    approveUser: async (id: string) => {
        set({ isLoading: true, error: null })
        try {
            const supabase = createClient()
            const { error } = await supabase
                .from('profiles')
                .update({ approval_status: 'APPROVED' })
                .eq('id', id)

            if (error) throw error
            // Remove from local state
            set((state) => ({
                pendingUsers: state.pendingUsers.filter((u) => u.id !== id)
            }))
        } catch (error: any) {
            set({ error: error.message })
            throw error // Re-throw so component can show alert
        } finally {
            set({ isLoading: false })
        }
    },

    rejectUser: async (id: string) => {
        set({ isLoading: true, error: null })
        try {
            const supabase = createClient()
            const { error } = await supabase
                .from('profiles')
                .update({ approval_status: 'REJECTED' })
                .eq('id', id)

            if (error) throw error
            set((state) => ({
                pendingUsers: state.pendingUsers.filter((u) => u.id !== id)
            }))
        } catch (error: any) {
            set({ error: error.message })
            throw error
        } finally {
            set({ isLoading: false })
        }
    }
}))
