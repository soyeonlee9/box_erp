import { create } from 'zustand';
import { UserAccount } from '@/types/Account';

interface AccountStore {
    accounts: UserAccount[];
    addAccount: (account: Omit<UserAccount, 'id' | 'createdAt'>) => void;
    updateAccount: (id: string, data: Partial<UserAccount>) => void;
    deleteAccount: (id: string) => void;
    toggleAccountActive: (id: string) => void;
}

const MOCK_ACCOUNTS: UserAccount[] = [
    {
        id: 'ACC-001',
        username: 'admin',
        name: '최고 관리자',
        role: 'ARCHETYPE',
        permissionLevel: 'admin',
        isActive: true,
        createdAt: new Date('2025-01-01T00:00:00Z').toISOString()
    },
    {
        id: 'ACC-002',
        username: 'manager_1',
        name: '발주 담당자',
        role: 'ARCHETYPE',
        permissionLevel: 'editor',
        isActive: true,
        createdAt: new Date('2025-01-02T00:00:00Z').toISOString()
    },
    {
        id: 'ACC-003',
        username: 'viewer_1',
        name: '임원진 (조회 전용)',
        role: 'ARCHETYPE',
        permissionLevel: 'viewer',
        isActive: true,
        createdAt: new Date('2025-01-03T00:00:00Z').toISOString()
    },
    {
        id: 'ACC-004',
        username: 'dawon_master',
        name: '다원테트라 생산팀',
        role: 'DAWON',
        permissionLevel: 'editor',
        factoryId: 'factory-1', // 다원테트라 ID라 가정
        isActive: true,
        createdAt: new Date('2025-01-04T00:00:00Z').toISOString()
    },
    {
        id: 'ACC-005',
        username: 'outsource_a',
        name: 'A외주공장 반장',
        role: 'OUTSOURCE',
        permissionLevel: 'editor',
        factoryId: 'factory-2', // 외주공장 ID라 가정
        isActive: true,
        createdAt: new Date('2025-01-05T00:00:00Z').toISOString()
    }
];

export const useAccountStore = create<AccountStore>((set) => ({
    accounts: MOCK_ACCOUNTS,
    addAccount: (newAccount) =>
        set((state) => {
            const newId = `ACC-${(state.accounts.length + 1).toString().padStart(3, '0')}`;
            return {
                accounts: [
                    ...state.accounts,
                    { ...newAccount, id: newId, createdAt: new Date().toISOString() }
                ]
            };
        }),
    updateAccount: (id, data) =>
        set((state) => ({
            accounts: state.accounts.map(acc => acc.id === id ? { ...acc, ...data } : acc)
        })),
    deleteAccount: (id) =>
        set((state) => ({
            accounts: state.accounts.filter(acc => acc.id !== id)
        })),
    toggleAccountActive: (id) =>
        set((state) => ({
            accounts: state.accounts.map(acc => acc.id === id ? { ...acc, isActive: !acc.isActive } : acc)
        })),
}));
