export type OrderStatus = '발주 대기' | '생산 중' | '생산 완료';

export interface BoxOrder {
    id: string;
    boxType: string;
    quantity: number;
    assignedTo: '다원테트라' | '외주공장' | null;
    status: OrderStatus;
    createdAt: string;
}
