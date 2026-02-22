import { create } from 'zustand';
import { CommonCode, CommonCodeGroup } from '@/types/CommonCode';

interface CommonCodeStore {
    codes: CommonCode[];
    addCode: (code: Omit<CommonCode, 'id' | 'createdAt' | 'isSystem'>) => void;
    updateCode: (id: string, data: Partial<CommonCode>) => void;
    deleteCode: (id: string) => void;
    toggleCodeActive: (id: string) => void;
    getCodesByGroup: (group: CommonCodeGroup) => CommonCode[];
}

const MOCK_CODES: CommonCode[] = [
    // 수량 단위
    { id: 'CODE-U01', group: 'UNIT', codeValue: 'EA', displayName: '개', orderIndex: 1, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
    { id: 'CODE-U02', group: 'UNIT', codeValue: 'SET', displayName: '세트', orderIndex: 2, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
    { id: 'CODE-U03', group: 'UNIT', codeValue: 'BOX', displayName: '박스', orderIndex: 3, isActive: true, isSystem: false, createdAt: new Date().toISOString() },
    { id: 'CODE-U04', group: 'UNIT', codeValue: 'R', displayName: '연 (500매)', description: '인쇄 기본 단위', orderIndex: 4, isActive: true, isSystem: false, createdAt: new Date().toISOString() },

    // 발주 상태 (OrderStatus 변경 대응)
    { id: 'CODE-O01', group: 'ORDER_STATUS', codeValue: 'PENDING', displayName: '발주 대기', orderIndex: 1, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
    { id: 'CODE-O02', group: 'ORDER_STATUS', codeValue: 'IN_PROGRESS', displayName: '생산 중', orderIndex: 2, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
    { id: 'CODE-O03', group: 'ORDER_STATUS', codeValue: 'COMPLETED', displayName: '생산 완료', orderIndex: 3, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
    { id: 'CODE-O04', group: 'ORDER_STATUS', codeValue: 'REJECTED', displayName: '반려됨', orderIndex: 4, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
    { id: 'CODE-O05', group: 'ORDER_STATUS', codeValue: 'HOLD', displayName: '작업 보류', description: '고객 요청이나 문제 발생 시 일시 정지', orderIndex: 5, isActive: true, isSystem: false, createdAt: new Date().toISOString() },

    // 세부 공정 상태 (SubProcessStatus 변경 대응)
    { id: 'CODE-S01', group: 'SUB_STATUS', codeValue: 'MATERIAL', displayName: '원단 입고', orderIndex: 1, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
    { id: 'CODE-S02', group: 'SUB_STATUS', codeValue: 'PRINT', displayName: '인쇄 중', orderIndex: 2, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
    { id: 'CODE-S03', group: 'SUB_STATUS', codeValue: 'COATING', displayName: '코팅/가공 중', orderIndex: 3, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
    { id: 'CODE-S04', group: 'SUB_STATUS', codeValue: 'INSPECT', displayName: '검수 중', orderIndex: 4, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
    { id: 'CODE-S05', group: 'SUB_STATUS', codeValue: 'READY', displayName: '출고 대기', orderIndex: 5, isActive: true, isSystem: true, createdAt: new Date().toISOString() },
];

export const useCommonCodeStore = create<CommonCodeStore>((set, get) => ({
    codes: MOCK_CODES,

    addCode: (newCode) => set((state) => {
        const prefix = newCode.group === 'UNIT' ? 'U' : newCode.group === 'ORDER_STATUS' ? 'O' : 'S';
        const groupCodes = state.codes.filter(c => c.group === newCode.group);
        const newId = `CODE-${prefix}${(groupCodes.length + 1).toString().padStart(2, '0')}`;

        return {
            codes: [...state.codes, {
                ...newCode,
                id: newId,
                isSystem: false, // 새로 추가하는 코드는 무조건 시스템 코드가 아님 (삭제 가능)
                createdAt: new Date().toISOString()
            }].sort((a, b) => a.orderIndex - b.orderIndex) // 정렬 유지
        };
    }),

    updateCode: (id, data) => set((state) => ({
        codes: state.codes.map(code => code.id === id ? { ...code, ...data } : code)
            .sort((a, b) => a.orderIndex - b.orderIndex)
    })),

    deleteCode: (id) => set((state) => {
        const target = state.codes.find(c => c.id === id);
        if (target?.isSystem) {
            console.error("시스템 코드는 삭제할 수 없습니다.");
            return state;
        }
        return {
            codes: state.codes.filter(code => code.id !== id)
        };
    }),

    toggleCodeActive: (id) => set((state) => {
        const target = state.codes.find(c => c.id === id);
        // 시스템 코드의 비활성화를 막고 싶다면 여기서 체크할 수도 있으나, 일단 허용 (필요성)
        return {
            codes: state.codes.map(code => code.id === id ? { ...code, isActive: !code.isActive } : code)
        };
    }),

    getCodesByGroup: (group) => {
        return get().codes.filter(c => c.group === group).sort((a, b) => a.orderIndex - b.orderIndex);
    }
}));
