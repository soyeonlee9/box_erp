export type CommonCodeGroup = 'UNIT' | 'ORDER_STATUS' | 'SUB_STATUS';

export interface CommonCode {
    id: string; // 고유 ID (예: CODE-001)
    group: CommonCodeGroup; // 그룹 (단위, 발주상태, 공정상태)
    codeValue: string; // 실제 코드 값 (예: 'EA', 'PENDING')
    displayName: string; // 화면 표시명 (예: '개', '발주 대기')
    description?: string; // 설명
    orderIndex: number; // 정렬 순서
    isActive: boolean; // 사용 여부
    isSystem: boolean; // 시스템 기본 코드 여부 (삭제 불가)
    createdAt: string;
}
