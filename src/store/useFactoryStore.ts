import { create } from 'zustand';
import { PartnerFactory } from '@/types/Factory';

interface FactoryStore {
    factories: PartnerFactory[];
    addFactory: (factory: Omit<PartnerFactory, 'id' | 'createdAt'>) => void;
    updateFactory: (id: string, updatedData: Partial<PartnerFactory>) => void;
    deleteFactory: (id: string) => void;
}

// 초기 목업 데이터 제공
const MOCK_FACTORIES: PartnerFactory[] = [
    {
        id: 'FAC-1001',
        name: '다원테트라',
        contactName: '김다원 파트장',
        contactPhone: '010-1234-5678',
        address: '경기도 파주시 교하로 123',
        createdAt: new Date('2025-01-10T09:00:00Z').toISOString(),
    },
    {
        id: 'FAC-1002',
        name: '외주공장',
        contactName: '박외주 소장',
        contactPhone: '010-9876-5432',
        address: '경기도 김포시 양촌읍 456',
        createdAt: new Date('2025-01-15T10:30:00Z').toISOString(),
    }
];

export const useFactoryStore = create<FactoryStore>((set) => ({
    factories: MOCK_FACTORIES,
    addFactory: (newFactory) =>
        set((state) => {
            const newId = `FAC-${1000 + state.factories.length + 1}`;
            const factory: PartnerFactory = {
                ...newFactory,
                id: newId,
                createdAt: new Date().toISOString()
            };
            return { factories: [...state.factories, factory] };
        }),
    updateFactory: (id, updatedData) =>
        set((state) => ({
            factories: state.factories.map((factory) =>
                factory.id === id ? { ...factory, ...updatedData } : factory
            ),
        })),
    deleteFactory: (id) =>
        set((state) => ({
            factories: state.factories.filter((factory) => factory.id !== id),
        })),
}));
