import React from 'react';
import { BoxOrder } from '@/types/BoxOrder';
import { X, User, MapPin, PackageOpen, CreditCard, Info } from 'lucide-react';

interface B2COrderDetailModalProps {
    order: BoxOrder | null;
    isOpen: boolean;
    onClose: () => void;
}

export function B2COrderDetailModal({ order, isOpen, onClose }: B2COrderDetailModalProps) {
    if (!isOpen || !order || !order.b2cInfo) return null;

    const { b2cInfo } = order;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
                            <Info className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">B2C 고객 주문 상세정보</h2>
                            <p className="text-sm text-gray-500 font-medium tracking-tight">
                                {b2cInfo.b2cOrderId} | {b2cInfo.orderDate}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 overflow-y-auto space-y-8">

                    {/* Customer & Shipping Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                                <User className="w-4 h-4 text-gray-400" />
                                주문자 정보
                            </h3>
                            <div className="space-y-3 bg-gray-50 p-4 rounded-2xl">
                                <div>
                                    <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">주문자명</span>
                                    <span className="text-sm text-gray-900 font-medium">{b2cInfo.ordererName}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">전화번호</span>
                                    <span className="text-sm text-gray-900 font-medium">{b2cInfo.ordererPhone || '-'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                                <MapPin className="w-4 h-4 text-gray-400" />
                                수령인 정보 (배송지)
                            </h3>
                            <div className="space-y-3 bg-gray-50 p-4 rounded-2xl">
                                <div>
                                    <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">수령인명</span>
                                    <span className="text-sm text-gray-900 font-medium">{b2cInfo.receiverName}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">전화번호</span>
                                    <span className="text-sm text-gray-900 font-medium">{b2cInfo.receiverPhone || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">우편번호 및 배송지 주소</span>
                                    <span className="text-sm text-gray-900 font-medium">[{b2cInfo.zipCode}] {b2cInfo.address}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">배송 메세지</span>
                                    <span className="text-sm text-gray-900 font-medium">{b2cInfo.shippingMessage || '없음'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Product & Payment Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                                <PackageOpen className="w-4 h-4 text-gray-400" />
                                상품 옵션
                            </h3>
                            <div className="space-y-3 bg-indigo-50/50 border border-indigo-100/50 p-4 rounded-2xl">
                                <div>
                                    <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">상품명</span>
                                    <span className="text-sm text-gray-900 font-medium">{b2cInfo.productName}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">옵션명</span>
                                    <span className="text-sm text-gray-900 font-medium">{b2cInfo.optionName || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">선택 수량</span>
                                    <span className="text-sm text-indigo-700 font-bold">{b2cInfo.quantity} 개</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                                <CreditCard className="w-4 h-4 text-gray-400" />
                                결제 금액
                            </h3>
                            <div className="space-y-3 bg-gray-50 p-4 rounded-2xl">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-bold text-gray-500">판매가</span>
                                    <span className="text-sm text-gray-900 font-medium">{b2cInfo.sellingPrice.toLocaleString()} 원</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-bold text-gray-500">배송비</span>
                                    <span className="text-sm text-gray-900 font-medium">{b2cInfo.shippingFee.toLocaleString()} 원</span>
                                </div>
                                <div className="pt-3 mt-1 border-t border-gray-200 flex justify-between items-center">
                                    <span className="text-sm font-bold text-gray-900">총 결제 금액</span>
                                    <span className="text-lg text-indigo-700 font-bold">
                                        {(b2cInfo.sellingPrice + b2cInfo.shippingFee).toLocaleString()} 원
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        확인
                    </button>
                </div>

            </div>
        </div>
    );
}
