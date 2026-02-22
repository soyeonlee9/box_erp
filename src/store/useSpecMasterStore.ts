import { create } from 'zustand';
import { SpecItem, SpecCategory } from '@/types/Specification';

interface SpecMasterStore {
    specs: SpecItem[];
    addSpec: (spec: Omit<SpecItem, 'id' | 'createdAt'>) => void;
    updateSpec: (id: string, updatedData: Partial<SpecItem>) => void;
    toggleSpecActive: (id: string) => void;
    deleteSpec: (id: string) => void;
}

// 초기 목업 데이터 제공
const MOCK_SPECS: SpecItem[] = [
    // 박스 형태
    { id: 'SPEC-1001', category: 'boxType', name: 'A형 골판지 상자', description: '가장 일반적인 형태의 택배 박스', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
    { id: 'SPEC-1002', category: 'boxType', name: 'B형 십자조립 박스', description: '바닥면이 십자로 조립되는 형태', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
    { id: 'SPEC-1003', category: 'boxType', name: 'G형 조립식 상자', description: '우체국 쇼핑몰 등에서 자주 쓰는 일체형 상자', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
    { id: 'SPEC-1004', category: 'boxType', name: '단상자 (싸바리용)', description: '고급 패키지 포장용 단상자', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },

    // 종이 재질
    { id: 'SPEC-2001', category: 'paper', name: 'SC마닐라 240g', description: '일반적인 단상자에 많이 쓰이는 가성비 재질', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
    { id: 'SPEC-2002', category: 'paper', name: '아이보리 300g', description: '화장품, 의약품 등에 쓰이는 고급지', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
    { id: 'SPEC-2003', category: 'paper', name: '로얄아이보리 350g', description: '최고급 패키지용 프리미엄 종이', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
    { id: 'SPEC-2004', category: 'paper', name: 'KLB 골판지 (E골)', description: '튼튼한 크라프트 재질의 얇은 골판지', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },

    // 가공 옵션 (코팅 등)
    { id: 'SPEC-3001', category: 'coating', name: '무광 라미네이팅', description: '차분하고 고급스러운 무광 코팅', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
    { id: 'SPEC-3002', category: 'coating', name: '유광 라미네이팅', description: '색상을 선명하게 해주는 유광 코팅', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
    { id: 'SPEC-3003', category: 'coating', name: '부분 UV 코팅', description: '특정 로고나 패턴만 반짝이게 강조', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
    { id: 'SPEC-3004', category: 'coating', name: '금박/은박 후가공', description: '상호나 로고에 메탈릭 박 처리를 함', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
    { id: 'SPEC-3005', category: 'coating', name: '코팅 없음 (무지)', description: '종이 본연의 질감을 살리는 무코팅 옵션', isActive: true, createdAt: new Date('2025-01-01T00:00:00Z').toISOString() },
];

export const useSpecMasterStore = create<SpecMasterStore>((set) => ({
    specs: MOCK_SPECS,
    addSpec: (newSpec) =>
        set((state) => {
            const prefix = newSpec.category === 'boxType' ? '1' : newSpec.category === 'paper' ? '2' : '3';
            const categoryCount = state.specs.filter(s => s.category === newSpec.category).length;
            const newId = `SPEC-${prefix}${(categoryCount + 1).toString().padStart(3, '0')}`;

            const spec: SpecItem = {
                ...newSpec,
                id: newId,
                createdAt: new Date().toISOString()
            };
            return { specs: [...state.specs, spec] };
        }),
    updateSpec: (id, updatedData) =>
        set((state) => ({
            specs: state.specs.map((spec) =>
                spec.id === id ? { ...spec, ...updatedData } : spec
            ),
        })),
    toggleSpecActive: (id) =>
        set((state) => ({
            specs: state.specs.map((spec) =>
                spec.id === id ? { ...spec, isActive: !spec.isActive } : spec
            ),
        })),
    deleteSpec: (id) =>
        set((state) => ({
            specs: state.specs.filter((spec) => spec.id !== id),
        })),
}));
