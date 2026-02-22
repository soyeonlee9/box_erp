export type SettlementStatus = 'PENDING' | 'PARTIAL' | 'COMPLETED';
export type SettlementType = 'INCOME' | 'EXPENSE'; // INCOME: 매출(고객사로부터 받을 돈), EXPENSE: 지출(공장에 줄 돈)

export interface SettlementItem {
    id: string;             // 정산 고유 ID (예: STL-202501-001)
    orderId: string;        // 연동된 발주 ID (주문번호)
    type: SettlementType;   // 입금(매출)인지 출금(지출)인지
    partnerName: string;    // 거래처명 (입금: 브랜드 고객사, 출금: 하청 공장)
    amount: number;         // 총 정산 대상 금액
    paidAmount: number;     // 현재까지 처리된(입/출금된) 금액
    status: SettlementStatus; // 정산 상태
    dueDate: string;        // 입금/지급 기한 (YYYY-MM-DD)
    completedDate?: string; // 정산 완전 종료(완납) 일자
    note?: string;          // 비고 (부분 입금 사유 등)
}

export interface SettlementSummaryStats {
    month: string;          // '2025-01'
    totalIncome: number;    // 월 총 매출액
    totalExpense: number;   // 월 총 매입액(지출)
    netProfit: number;      // 월 순이익 (Income - Expense)
    pendingIncome: number;  // 미수금 (아직 덜 받은 돈)
}
