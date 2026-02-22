export interface ClientOrderHistory {
    orderId: string;
    date: string;       // 발주 일자 (YYYY-MM-DD)
    boxType: string;    // 박스 형태
    quantity: number;   // 수량
    unit: string;       // 단위
    unitPrice: number;  // 당시 공급 단가
    totalPrice: number; // 총 납품 금액
}

export interface ClientData {
    id: string;             // 거래처 고유 ID (예: CLT-001)
    name: string;           // 브랜드명 (예: 오버더피치, 포터 등)
    contactPerson: string;  // 담당자 성함
    contactNumber: string;  // 담당자 연락처
    email: string;          // 이메일
    address?: string;       // 배송지 주소 등

    // 브랜드 관리 정보
    logoFileUrl?: string;   // 로고 가이드라인 파일 경로/링크 (AI/PDF 등)
    preferredPaper?: string;// 선호하는 종이 재질/원단 (예: KLB 175g)
    preferredCoating?: string;// 선호하는 코팅/가공 (예: 무광코팅, 금박)
    notes?: string;         // 주요 특이사항 및 메모 (최소 수량, 특별 요청사항 등)

    // 이력
    orderHistory: ClientOrderHistory[]; // 과거 발주 및 단가 이력
    registeredAt: string;   // 등록 일자
}
