import { create } from 'zustand';
import { InventoryItem, InventoryCategory } from '@/types/Inventory';

interface InventoryStore {
    items: InventoryItem[];
    // 재고 아이템 추가
    addItem: (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => void;
    // 재고 아이템 갱신
    updateItem: (id: string, updates: Partial<InventoryItem>) => void;
    // 수량 조정 (입출고)
    adjustStock: (id: string, amount: number) => void;
    // 재고 아이템 삭제
    deleteItem: (id: string) => void;
    // 특정 카테고리의 아이템만 가져오기
    getItemsByCategory: (category: InventoryCategory) => InventoryItem[];
    // 안전 재고 부족 항목 가져오기
    getLowStockItems: () => InventoryItem[];
}

const formatDate = () => new Date().toISOString();

export const useInventoryStore = create<InventoryStore>((set, get) => ({
    // Mock Data
    items: [
        {
            id: 'INV-001',
            category: '원부자재',
            name: 'SC마닐라 240g',
            spec: '1000x800',
            currentStock: 1500,
            safetyStock: 500,
            unit: '장',
            location: 'A창고 1구역',
            lastUpdated: formatDate(),
        },
        {
            id: 'INV-002',
            category: '원부자재',
            name: 'KLB 175g',
            spec: '900x600',
            currentStock: 200,
            safetyStock: 300,
            unit: '장',
            location: 'A창고 2구역',
            lastUpdated: formatDate(),
            notes: '다음 주 발주 예상',
        },
        {
            id: 'INV-003',
            category: '완제품',
            name: '콜드브루 선물세트 박스',
            spec: '300x200x100',
            clientName: '에이원커피',
            currentStock: 5000,
            safetyStock: 1000,
            unit: '개',
            location: '완제품창고 B동',
            lastUpdated: formatDate(),
        },
        {
            id: 'INV-004',
            category: '원부자재',
            name: '무광 코팅지 롤',
            spec: '1000mm 폭',
            currentStock: 15,
            safetyStock: 10,
            unit: '롤',
            location: '코팅실 앞',
            lastUpdated: formatDate(),
        },
    ],

    addItem: (newItemInfo) => set((state) => {
        const newId = `INV-${String(state.items.length + 1).padStart(3, '0')}`;
        const newItem: InventoryItem = {
            ...newItemInfo,
            id: newId,
            lastUpdated: formatDate()
        };
        return { items: [newItem, ...state.items] };
    }),

    updateItem: (id, updates) => set((state) => ({
        items: state.items.map(item =>
            item.id === id ? { ...item, ...updates, lastUpdated: formatDate() } : item
        )
    })),

    adjustStock: (id, amount) => set((state) => ({
        items: state.items.map(item => {
            if (item.id === id) {
                const newStock = Math.max(0, item.currentStock + amount); // 재고는 음수가 될 수 없음
                return { ...item, currentStock: newStock, lastUpdated: formatDate() };
            }
            return item;
        })
    })),

    deleteItem: (id) => set((state) => ({
        items: state.items.filter(item => item.id !== id)
    })),

    getItemsByCategory: (category) => {
        return get().items.filter(item => item.category === category);
    },

    getLowStockItems: () => {
        return get().items.filter(item => item.currentStock <= item.safetyStock);
    },
}));
