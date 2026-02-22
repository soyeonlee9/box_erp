import { create } from 'zustand';
import { ClientData, ClientOrderHistory } from '@/types/Client';

interface ClientStore {
    clients: ClientData[];
    // 거래처 추가
    addClient: (client: Omit<ClientData, 'id' | 'registeredAt' | 'orderHistory'>) => void;
    // 거래처 수정
    updateClient: (id: string, updates: Partial<ClientData>) => void;
    // 거래처 삭제
    deleteClient: (id: string) => void;
    // 특정 거래처 조회
    getClientById: (id: string) => ClientData | undefined;
    // 과거 발주 이력(단가 포함) 수동 추가용 (실제 프로덕션에선 Order 완료시 자동 연동)
    addOrderHistory: (clientId: string, history: ClientOrderHistory) => void;
}

const formatDate = (dateString?: string) => {
    return dateString || new Date().toISOString().split('T')[0];
};

export const useClientStore = create<ClientStore>((set, get) => ({
    // Mock Data for Fashion Brands
    clients: [
        {
            id: 'CLT-001',
            name: 'Mardi Mercredi (마르디 메크르디)',
            contactPerson: '김지은 팀장',
            contactNumber: '010-1234-5678',
            email: 'je.kim@mardimercredi.com',
            address: '서울 강남구 논현로 123, 4층',
            logoFileUrl: 'mardi_logo_guide_v2.ai',
            preferredPaper: 'E골 편면 골판지 + SC마닐라 240g',
            preferredCoating: '무광 라미네이팅',
            notes: '친환경 콩기름 잉크 인쇄 선호. 최소 수량 5,000개 단위 발주.',
            registeredAt: '2025-01-15',
            orderHistory: [
                {
                    orderId: 'ORD-202501-01',
                    date: '2025-01-20',
                    boxType: '의류 포장용 택배박스 (350x250x100)',
                    quantity: 5000,
                    unit: '개',
                    unitPrice: 550,
                    totalPrice: 2750000
                },
                {
                    orderId: 'ORD-202505-02',
                    date: '2025-05-10',
                    boxType: '액세서리 소박스 (150x150x50)',
                    quantity: 10000,
                    unit: '개',
                    unitPrice: 320,
                    totalPrice: 3200000
                }
            ]
        },
        {
            id: 'CLT-002',
            name: 'ANDERSSON BELL (앤더슨벨)',
            contactPerson: '박준호 대리',
            contactNumber: '010-9876-5432',
            email: 'junho@anderssonbell.com',
            address: '서울 성동구 연무장길 45, 2층',
            logoFileUrl: 'andersson_bell_logo.pdf',
            preferredPaper: 'KLB 175g + 골판지 B골',
            preferredCoating: '없음 (내추럴 룩 선호)',
            notes: '무지 박스 위에 검은색 1도 실크스크린 인쇄 포인트. 모서리 마감 깔끔하게.',
            registeredAt: '2025-03-05',
            orderHistory: [
                {
                    orderId: 'ORD-202504-12',
                    date: '2025-04-15',
                    boxType: '신발 패키지 박스 (300x200x120)',
                    quantity: 3000,
                    unit: '개',
                    unitPrice: 850,
                    totalPrice: 2550000
                }
            ]
        },
        {
            id: 'CLT-003',
            name: 'SCULPTOR (스컬프터)',
            contactPerson: '최민영 실장',
            contactNumber: '010-5555-4444',
            email: 'min@sculptor.kr',
            logoFileUrl: 'sculptor_bi.ai',
            preferredPaper: '아이보리지 300g',
            preferredCoating: '유광 라미네이팅 + 부분 에폭시',
            notes: '매 시즌마다 박스 전면부 컬러 변경. 시즌 2달 전 컨택 필수.',
            registeredAt: '2025-08-20',
            orderHistory: []
        },
    ],

    addClient: (newClientInfo) => set((state) => {
        const newId = `CLT-${String(state.clients.length + 1).padStart(3, '0')}`;
        const newClient: ClientData = {
            ...newClientInfo,
            id: newId,
            registeredAt: formatDate(),
            orderHistory: []
        };
        return { clients: [newClient, ...state.clients] };
    }),

    updateClient: (id, updates) => set((state) => ({
        clients: state.clients.map(client =>
            client.id === id ? { ...client, ...updates } : client
        )
    })),

    deleteClient: (id) => set((state) => ({
        clients: state.clients.filter(client => client.id !== id)
    })),

    getClientById: (id) => {
        return get().clients.find(client => client.id === id);
    },

    addOrderHistory: (clientId, history) => set((state) => ({
        clients: state.clients.map(client => {
            if (client.id === clientId) {
                return {
                    ...client,
                    orderHistory: [history, ...client.orderHistory] // 최신 이력이 위로 오도록 배열 맨 앞에 추가
                };
            }
            return client;
        })
    }))
}));
