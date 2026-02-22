import { create } from 'zustand';
import { User, Role } from '@/types';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    login: (user: User) => void;
    logout: () => void;
    setUser: (user: Partial<User>) => void;
    setRoleForPrototype: (role: Role) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    login: (user) => set({ user, isAuthenticated: true }),
    logout: () => set({ user: null, isAuthenticated: false }),
    setUser: (userData) => set((state) => ({
        user: state.user ? { ...state.user, ...userData } as User : userData as User,
        isAuthenticated: true
    })),
    // === 프로토타입용 빠른 권한 전환 함수 ===
    setRoleForPrototype: (role: Role) => set((state) => ({
        user: {
            id: `mock-${role.toLowerCase()}`,
            name: `Test ${role}`,
            role: role,
            factoryName: role === 'ARCHETYPE' ? undefined : `${role} Factory`,
        },
        isAuthenticated: true
    }))
}));
