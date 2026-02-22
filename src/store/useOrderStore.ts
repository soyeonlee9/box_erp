import { create } from 'zustand';
import { BoxOrder, OrderStatus } from '@/types/BoxOrder';

interface OrderStore {
    orders: BoxOrder[];
    addOrder: (order: Omit<BoxOrder, 'id' | 'createdAt'>) => void;
    updateOrderStatus: (id: string, status: OrderStatus) => void;
    assignOrder: (id: string, factory: '다원테트라' | '외주공장') => void;
}

// Initial Mock Data
const MOCK_ORDERS: BoxOrder[] = [
    {
        id: 'ORD-001',
        boxType: 'A형 골판지 상자 (500x400x300)',
        quantity: 1000,
        assignedTo: '다원테트라',
        status: '생산 중',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    },
    {
        id: 'ORD-002',
        boxType: 'B형 칼라 박스 (소형)',
        quantity: 5000,
        assignedTo: '외주공장',
        status: '발주 대기',
        createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    },
    {
        id: 'ORD-003',
        boxType: '과일 포장용 박스 (사과 10kg)',
        quantity: 2000,
        assignedTo: '다원테트라',
        status: '생산 완료',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
        id: 'ORD-004',
        boxType: '택배용 C형 상자 (200x200x150)',
        quantity: 1500,
        assignedTo: null,
        status: '발주 대기',
        createdAt: new Date().toISOString(),
    },
    {
        id: 'ORD-005',
        boxType: '프리미엄 선물세트 싸바리박스',
        quantity: 300,
        assignedTo: '외주공장',
        status: '생산 중',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
];

export const useOrderStore = create<OrderStore>((set) => ({
    orders: MOCK_ORDERS,

    addOrder: (newOrder) => set((state) => {
        // Generate simple ID for prototype
        const newId = `ORD-${String(state.orders.length + 1).padStart(3, '0')}`;
        const order: BoxOrder = {
            ...newOrder,
            id: newId,
            createdAt: new Date().toISOString()
        };
        return { orders: [order, ...state.orders] };
    }),

    updateOrderStatus: (id, newStatus) => set((state) => ({
        orders: state.orders.map((order) =>
            order.id === id ? { ...order, status: newStatus } : order
        )
    })),

    assignOrder: (id, factory) => set((state) => ({
        orders: state.orders.map((order) =>
            order.id === id ? { ...order, assignedTo: factory } : order
        )
    })),
}));
