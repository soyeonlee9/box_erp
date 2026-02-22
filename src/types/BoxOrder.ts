export type OrderStatus = '발주 대기' | '생산 중' | '생산 완료' | '반려됨';

export type SubProcessStatus = '원단 입고' | '인쇄 중' | '코팅/가공 중' | '검수 중' | '출고 대기';

export interface OrderHistoryEvent {
    timestamp: string;
    action: string;
    actor: string;
    details?: string;
}

export interface BoxOrder {
    id: string;
    boxType: string;
    brand?: string; // 브랜드명
    quantity: number;
    unit?: string; // 수량 단위 (EA, R 등)
    dueDate?: string; // 납기일 (YYYY-MM-DD 형식)
    paperType?: string; // 종이 재질 (ex: SC마닐라 240g)
    coating?: string; // 코팅 종류 (ex: 무광 라미네이팅)
    specDescription?: string; // 기타 상세 사양
    designFileUrl?: string; // 디자인 파일 URL (ex: .ai 파일 다운로드 링크)
    quotationPrice?: number; // 최종 견적 확정 금액
    assignedTo: string | null;
    status: OrderStatus;
    subStatus?: SubProcessStatus;
    rejectionReason?: string;
    isSample?: boolean; // 본 발주 vs 샘플 발주 토글
    deliveryMethod?: string; // 배송 방식 (퀵, 용달, 택배, 방문 수령 등)
    trackingNumber?: string; // 운송장 번호 또는 기사님 연락처
    orderType?: 'B2B' | 'B2C';// 발주 유형 (기본 B2B, 고도몰/스마트스토어 B2C)
    b2cInfo?: {               // B2C 주문 상세 정보
        b2cOrderId: string;     // 주문번호
        orderDate: string;      // 주문일시
        ordererName: string;    // 주문자명
        ordererPhone: string;   // 문자전화번호
        receiverName: string;   // 수령인명
        receiverPhone: string;  // 수령인전화번호
        zipCode: string;        // 우편번호
        address: string;        // 배송지주소
        productName: string;    // 상품명
        optionName: string;     // 옵션명
        quantity: number;       // 수량
        sellingPrice: number;   // 판매가
        shippingFee: number;    // 배송비
        orderStatus: string;    // 주문상태
        shippingMessage: string;// 배송메세지
    };
    history: OrderHistoryEvent[];
    createdAt: string;
}
