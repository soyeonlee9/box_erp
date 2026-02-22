export type SpecCategory = 'paper' | 'boxType' | 'coating';

export interface SpecItem {
    id: string;
    category: SpecCategory;
    name: string; // 종이 종류, 박스 형태, 가공 옵션명
    description?: string; // 부가 설명
    isActive: boolean; // 활성화 여부
    createdAt: string;
}
