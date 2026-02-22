import { create } from 'zustand';
import { SettlementItem, SettlementStatus, SettlementSummaryStats } from '@/types/Settlement';

interface SettlementStore {
    items: SettlementItem[];
    // 정산 항목 상태 변경 (입금 처리 등)
    updateStatus: (id: string, status: SettlementStatus, amountPaid?: number) => void;
    // 월별 통계 데이터 생성 및 반환
    getMonthlyStats: () => SettlementSummaryStats[];
    // 조건별 리스트 필터링 (미완료 건 보기용 등)
    getPendingSettlements: () => SettlementItem[];
}

// Helper: 현재 시간을 YYYY-MM 형태로 반환
const getCurrentMonthRaw = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export const useSettlementStore = create<SettlementStore>((set, get) => ({
    // Mock Data for Settlements
    items: [
        {
            id: 'STL-202501-001',
            orderId: 'ORD-202501-01',
            type: 'INCOME', // 고객사로부터 받는 돈
            partnerName: '마르디 메크르디',
            amount: 2750000,
            paidAmount: 2750000,
            status: 'COMPLETED',
            dueDate: '2025-01-31',
            completedDate: '2025-01-25'
        },
        {
            id: 'STL-202501-002',
            orderId: 'ORD-202501-01',
            type: 'EXPENSE', // 다원테트라/외주에 지급할 돈
            partnerName: '다원테트라',
            amount: 1500000,
            paidAmount: 1500000,
            status: 'COMPLETED',
            dueDate: '2025-02-10',
            completedDate: '2025-02-05'
        },
        {
            id: 'STL-202504-012',
            orderId: 'ORD-202504-12',
            type: 'INCOME',
            partnerName: '앤더슨벨',
            amount: 2550000,
            paidAmount: 1000000, // 계약금 성격으로 일부 입금됨
            status: 'PARTIAL',
            dueDate: '2025-04-30',
            note: '선금 100만원 입금 완료. 잔금 155만원 생산 완료 후 지급 예정'
        },
        {
            id: 'STL-202504-013',
            orderId: 'ORD-202504-12',
            type: 'EXPENSE',
            partnerName: '성우패키지(외주)',
            amount: 1200000,
            paidAmount: 0,
            status: 'PENDING',
            dueDate: '2025-05-15',
        },
        {
            id: 'STL-202505-002',
            orderId: 'ORD-202505-02',
            type: 'INCOME',
            partnerName: '마르디 메크르디',
            amount: 3200000,
            paidAmount: 0,
            status: 'PENDING',
            dueDate: '2025-05-31',
        },
        {
            id: 'STL-202505-003',
            orderId: 'ORD-202505-02',
            type: 'EXPENSE',
            partnerName: '다원테트라',
            amount: 1800000,
            paidAmount: 0,
            status: 'PENDING',
            dueDate: '2025-06-10',
        }
    ],

    updateStatus: (id: string, status: SettlementStatus, amountPaid?: number) => set((state: SettlementStore) => ({
        items: state.items.map((item: SettlementItem) => {
            if (item.id === id) {
                const totalPaid = amountPaid !== undefined ? amountPaid : (status === 'COMPLETED' ? item.amount : item.paidAmount);
                return {
                    ...item,
                    status,
                    paidAmount: totalPaid,
                    completedDate: status === 'COMPLETED' ? new Date().toISOString().split('T')[0] : item.completedDate
                };
            }
            return item;
        })
    })),

    getMonthlyStats: () => {
        const items = get().items;
        //월별 데이터를 축적할 객체 (key: YYYY-MM)
        const monthlyAcc: Record<string, SettlementSummaryStats> = {};

        items.forEach((item: SettlementItem) => {
            // 귀속월 기준: dueDate의 연/월
            const month = item.dueDate.substring(0, 7);

            if (!monthlyAcc[month]) {
                monthlyAcc[month] = {
                    month,
                    totalIncome: 0,
                    totalExpense: 0,
                    netProfit: 0,
                    pendingIncome: 0
                };
            }

            if (item.type === 'INCOME') {
                monthlyAcc[month].totalIncome += item.amount;
                // 아직 덜 받은 돈 계산
                if (item.status !== 'COMPLETED') {
                    monthlyAcc[month].pendingIncome += (item.amount - item.paidAmount);
                }
            } else if (item.type === 'EXPENSE') {
                monthlyAcc[month].totalExpense += item.amount;
            }
        });

        // 순이익 최종 계산 및 배열 변환
        return Object.values(monthlyAcc)
            .map((stat: SettlementSummaryStats) => ({
                ...stat,
                netProfit: stat.totalIncome - stat.totalExpense
            }))
            .sort((a, b) => a.month.localeCompare(b.month)); // 월 오름차순 정렬
    },

    getPendingSettlements: () => {
        return get().items.filter((item: SettlementItem) => item.status !== 'COMPLETED');
    }
}));
