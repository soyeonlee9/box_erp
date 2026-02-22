import { useSettlementStore } from '@/store/useSettlementStore';
import { SettlementStatus, SettlementType } from '@/types/Settlement';

export const useSettlements = () => {
    const { items, updateStatus, getMonthlyStats, getPendingSettlements } = useSettlementStore();

    // 1. 상태 변경 래핑 함수들
    const markAsCompleted = (id: string, fullAmount: number) => {
        updateStatus(id, 'COMPLETED', fullAmount);
    };

    const markAsPending = (id: string) => {
        updateStatus(id, 'PENDING', 0);
    };

    const markAsPartial = (id: string, amountPaid: number) => {
        updateStatus(id, 'PARTIAL', amountPaid);
    };

    // 2. 전체 통계 요약 (모든 데이터를 합산 - 위젯용)
    const getOverallStats = () => {
        const stats = getMonthlyStats();

        return stats.reduce((acc, curr) => ({
            totalIncome: acc.totalIncome + curr.totalIncome,
            totalExpense: acc.totalExpense + curr.totalExpense,
            netProfit: acc.netProfit + curr.netProfit,
            pendingIncome: acc.pendingIncome + curr.pendingIncome,
        }), { totalIncome: 0, totalExpense: 0, netProfit: 0, pendingIncome: 0 });
    };

    // 3. 특정 조건 필터링 함수
    const getItemsByType = (type: SettlementType) => {
        return items.filter(item => item.type === type);
    };

    return {
        items,
        monthlyStats: getMonthlyStats(),
        overallStats: getOverallStats(),
        pendingItems: getPendingSettlements(),

        // Actions
        markAsCompleted,
        markAsPending,
        markAsPartial,
        getItemsByType
    };
};
