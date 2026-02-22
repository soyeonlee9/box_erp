export type InventoryCategory = '원부자재' | '완제품';
export type InventoryUnit = '장' | '롤' | 'kg' | '개' | '박스' | string;

export interface InventoryItem {
    id: string; // 재고 고유 ID (예: INV-001)
    category: InventoryCategory; // 원부자재 또는 완제품 대분류
    name: string; // 품목명 (예: SC마닐라 240g, 원두 패키지 박스 등)
    spec?: string; // 규격 (예: 1000x700, 150x200x50 등)
    currentStock: number; // 현재 재고 수량
    safetyStock: number; // 안전 재고 (이 수치 이하로 떨어지면 경고)
    unit: InventoryUnit; // 수량 단위
    location?: string; // 보관 위치 (예: A창고 1구역)
    clientName?: string; // 완제품일 경우 고객사(브랜드)명
    lastUpdated: string; // 마지막 업데이트 일시 (ISO string)
    notes?: string; // 비고 관리
}
