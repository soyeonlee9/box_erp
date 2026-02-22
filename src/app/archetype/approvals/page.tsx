'use client';

import { useOrderStore } from '@/store/useOrderStore';
import { StatusBadge } from '@/components/ui/Badge';
import { CheckCircle, XCircle, Search, Package, Factory, AlertCircle, X, Send, Calculator, Clock, ChevronRight } from 'lucide-react';
import { useState } from 'react';

export default function ArchetypeApprovals() {
    const { orders, updateOrderStatus, rejectOrder, confirmQuotationAndApprove } = useOrderStore();
    const [searchTerm, setSearchTerm] = useState('');

    // Rejection Modal State
    const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');

    const [quotingOrderId, setQuotingOrderId] = useState<string | null>(null);
    const [quotationAmount, setQuotationAmount] = useState<string>('');

    // Tab State
    const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');

    // 1. 발주 대기 상태인 주문만 필터링 (검토 바구니)
    const pendingOrders = orders.filter(
        (order) =>
            order.status === '발주 대기' &&
            (order.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.boxType.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // 2. 처리 완료된 이력 필터링 (히스토리 탭)
    const processedOrders = orders.filter(
        (order) =>
            order.status !== '발주 대기' &&
            (order.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.boxType.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const handleRejectClick = (id: string) => {
        setRejectingOrderId(id);
        setRejectionReason('');
    };

    const handleConfirmReject = () => {
        if (rejectingOrderId && rejectionReason.trim()) {
            rejectOrder(rejectingOrderId, rejectionReason.trim());
            setRejectingOrderId(null);
            setRejectionReason('');
        } else {
            alert('반려 사유를 입력해주세요.');
        }
    };

    const handleApproveClick = (id: string) => {
        setQuotingOrderId(id);
        setQuotationAmount('');
    };

    const handleConfirmQuotation = () => {
        const amount = Number(quotationAmount.replace(/[^0-9]/g, ''));
        if (quotingOrderId && amount > 0) {
            confirmQuotationAndApprove(quotingOrderId, amount);
            setQuotingOrderId(null);
            setQuotationAmount('');
        } else {
            alert('올바른 최종 견적 금액을 입력해주세요.');
        }
    };

    const formatCurrency = (value: string) => {
        const num = value.replace(/[^0-9]/g, '');
        return num ? Number(num).toLocaleString() : '';
    };

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuotationAmount(formatCurrency(e.target.value));
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b pb-5">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                        <CheckCircle className="w-6 h-6 text-indigo-600" />
                        발주 승인/반려 검토
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        새로 들어온 주문들이 실수 없이 제작될 수 있도록, 관리자가 한 번 더 꼼꼼히 체크하는 리스트예요.
                    </p>
                </div>

                <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'pending'
                            ? 'bg-white text-indigo-700 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                            }`}
                    >
                        검토 바구니
                        {pendingOrders.length > 0 && (
                            <span className={`px-1.5 py-0.5 rounded-full text-xs ${activeTab === 'pending' ? 'bg-indigo-100' : 'bg-gray-200'}`}>
                                {pendingOrders.length}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'history'
                            ? 'bg-white text-indigo-700 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                            }`}
                    >
                        <Clock className="w-4 h-4" /> 처리 내역
                    </button>
                </div>
            </div>

            {/* 검색 및 상단 컨트롤 */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
                <div className="relative max-w-md">
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">검색어</label>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="브랜드명, 박스 종류 검색..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                        />
                    </div>
                </div>
            </div>

            {/* 데이터 리스트 영역 */}
            {activeTab === 'pending' ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-6 gap-4">
                    {pendingOrders.length > 0 ? (
                        pendingOrders.map((order) => (
                            <div key={order.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
                                {/* ... (기존 보류 카드 내용) ... */}
                                <div className="p-5 border-b border-gray-100 flex-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded w-max mb-1">
                                                {order.id}
                                            </span>
                                            <span className="font-bold text-gray-900 text-lg">
                                                {order.brand || '브랜드 미지정'}
                                            </span>
                                        </div>
                                        <StatusBadge status={order.status} size="lg" />
                                    </div>

                                    <h3 className="font-bold text-gray-800 text-base mb-2">
                                        {order.boxType}
                                    </h3>

                                    <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm mt-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                        <div>
                                            <span className="block text-xs text-gray-500 font-bold mb-0.5">제작 수량</span>
                                            <span className="font-black text-indigo-700 text-base">
                                                {order.quantity.toLocaleString()} <span className="text-indigo-500 font-medium text-sm">{order.unit || '개'}</span>
                                            </span>
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-500 font-bold mb-0.5">할당 공장</span>
                                            <span className="font-bold flex items-center gap-1 text-gray-800">
                                                <Factory className="w-3.5 h-3.5 text-gray-400" />
                                                {order.assignedTo || <span className="text-red-500">미지정</span>}
                                            </span>
                                        </div>
                                        <div className="col-span-2 grid grid-cols-2 gap-4 pt-2 border-t border-gray-200/60 mt-1">
                                            <div>
                                                <span className="block text-xs text-gray-500 font-bold mb-0.5">종이 재질</span>
                                                <span className="font-medium text-gray-700">{order.paperType || '확인 필요'}</span>
                                            </div>
                                            <div>
                                                <span className="block text-xs text-gray-500 font-bold mb-0.5">납기일</span>
                                                <span className="font-medium text-gray-700">{order.dueDate ? new Date(order.dueDate).toLocaleDateString() : '미정'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex items-center gap-2 text-sm text-gray-500 font-medium">
                                        <Package className="w-4 h-4 text-gray-400" />
                                        디자인 도안 {order.designFileUrl ? '확인 완료 (1건)' : '미첨부'}
                                    </div>
                                </div>

                                <div className="bg-gray-50 p-3 flex gap-2">
                                    <button
                                        onClick={() => handleRejectClick(order.id)}
                                        className="flex-1 flex justify-center items-center gap-2 py-3 bg-white border border-gray-300 hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-gray-700 font-bold rounded-xl transition-colors"
                                    >
                                        <XCircle className="w-5 h-5 mb-0.5" /> 반려
                                    </button>
                                    <button
                                        onClick={() => handleApproveClick(order.id)}
                                        className="flex-1 flex justify-center items-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-colors"
                                    >
                                        <Calculator className="w-5 h-5 mb-0.5" /> 최종 견적 및 승인
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="lg:col-span-2 py-20 bg-white rounded-2xl border border-gray-200 border-dashed flex flex-col items-center justify-center text-gray-500">
                            <CheckCircle className="w-16 h-16 text-gray-200 mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-1">모든 주문 검토 완료!</h3>
                            <p className="text-sm">현재 대기 중인 발주 건이 없습니다.</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {processedOrders.length > 0 ? (
                        processedOrders.map((order) => (
                            <div key={order.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row">
                                <div className="p-5 md:w-1/3 border-b md:border-b-0 md:border-r border-gray-100 bg-gray-50/50 flex flex-col justify-center">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs font-bold text-gray-500 bg-gray-200/60 px-2 py-0.5 rounded w-max">
                                            {order.id}
                                        </span>
                                        <StatusBadge status={order.status} size="sm" />
                                    </div>
                                    <h3 className="font-bold text-gray-900 text-lg">
                                        {order.brand || '브랜드 미지정'}
                                    </h3>
                                    <p className="text-sm font-medium text-gray-600 mt-1">
                                        {order.boxType}
                                    </p>
                                    {order.status === '반려됨' && order.rejectionReason && (
                                        <div className="mt-4 p-3 bg-red-50 rounded-xl border border-red-100 text-sm">
                                            <div className="font-bold text-red-700 mb-1 flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" /> 반려 사유</div>
                                            <div className="text-red-600">{order.rejectionReason}</div>
                                        </div>
                                    )}
                                </div>

                                <div className="p-5 md:w-2/3">
                                    <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-1.5">
                                        <Clock className="w-4 h-4 text-indigo-600" /> 진행 타임라인
                                    </h4>
                                    <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-indigo-100 before:to-transparent pl-6 md:pl-0">
                                        {order.history && order.history.map((event, idx) => (
                                            <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group border-l-2 md:border-l-0 border-indigo-100 pl-4 md:pl-0 pb-4 last:pb-0 pt-0">
                                                <div className="md:w-1/2 flex flex-col md:items-end md:pr-8 text-left md:text-right w-full">
                                                    <div className="text-xs font-bold text-indigo-500 mb-0.5 flex items-center md:justify-end gap-1.5">
                                                        {new Date(event.timestamp).toLocaleString()}
                                                    </div>
                                                    <div className="bg-white border shadow-sm rounded-xl p-3 inline-block relative z-10 w-full md:w-auto">
                                                        <div className="font-bold text-gray-800 text-sm flex items-center gap-2 md:justify-end">
                                                            <span>{event.action}</span>
                                                        </div>
                                                        {(event.actor || event.details) && (
                                                            <div className="mt-1.5 pt-1.5 border-t border-gray-100 text-xs text-gray-500 flex flex-col gap-0.5">
                                                                {event.actor && <span>담당: <b>{event.actor}</b></span>}
                                                                {event.details && <span className="text-indigo-600 font-medium">{event.details}</span>}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="absolute left-[-5px] md:left-1/2 md:-translate-x-1/2 flex items-center justify-center w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-white z-10"></div>
                                                <div className="hidden md:block md:w-1/2 md:pl-8">
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-20 bg-white rounded-2xl border border-gray-200 border-dashed flex flex-col items-center justify-center text-gray-500">
                            <CheckCircle className="w-16 h-16 text-gray-200 mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-1">처리 내역이 없습니다</h3>
                        </div>
                    )}
                </div>
            )}

            {/* 반려 사유 입력 모달 */}
            {rejectingOrderId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden scale-in-center">
                        <div className="bg-red-50 border-b border-red-100 px-6 py-4 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-red-700 flex items-center gap-2">
                                <AlertCircle className="w-5 h-5" /> 발주 반려하기
                            </h2>
                            <button
                                onClick={() => setRejectingOrderId(null)}
                                className="p-1 px-1.5 text-red-400 hover:bg-red-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6">
                            <p className="text-sm font-medium text-gray-600 mb-4">
                                주문자에게 전달될 구체적인 반려 사유를 입력해주세요.<br />
                                <span className="text-xs text-gray-400 font-normal">예: "디자인 도안 파일 손상으로 확인이 어렵습니다."</span>
                            </p>

                            <textarea
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                placeholder="여기에 반려 사유를 입력하세요..."
                                className="w-full h-32 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:bg-white transition-all text-sm font-medium resize-none"
                                autoFocus
                            />
                        </div>

                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex gap-3 justify-end">
                            <button
                                onClick={() => setRejectingOrderId(null)}
                                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-50 transition-colors text-sm"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleConfirmReject}
                                className="flex items-center gap-2 px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-sm transition-colors text-sm"
                            >
                                <Send className="w-4 h-4" /> 반려 발송
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 최종 견적 확정 (승인) 모달 */}
            {quotingOrderId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden scale-in-center">
                        <div className="bg-indigo-50 border-b border-indigo-100 px-6 py-4 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-indigo-800 flex items-center gap-2">
                                <Calculator className="w-5 h-5" /> 최종 견적 확정
                            </h2>
                            <button
                                onClick={() => setQuotingOrderId(null)}
                                className="p-1 px-1.5 text-indigo-400 hover:bg-indigo-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6">
                            <p className="text-sm font-medium text-gray-600 mb-5">
                                해당 주문의 생산을 승인하기 전, 실제 제작 사양과 수량을 바탕으로 <span className="text-indigo-600 font-bold">최종 확정 금액</span>을 입력해주세요.
                            </p>

                            <div className="relative">
                                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">최종 납품 단가 (총액)</label>
                                <div className="relative flex items-center">
                                    <span className="absolute left-4 text-gray-500 font-bold">₩</span>
                                    <input
                                        type="text"
                                        value={quotationAmount}
                                        onChange={handleAmountChange}
                                        placeholder="0"
                                        className="w-full pl-8 pr-12 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-xl font-black text-gray-900 text-right"
                                        autoFocus
                                    />
                                    <span className="absolute right-4 text-gray-500 font-bold">원</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex gap-3 justify-end">
                            <button
                                onClick={() => setQuotingOrderId(null)}
                                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-50 transition-colors text-sm"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleConfirmQuotation}
                                className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-sm transition-colors text-sm"
                            >
                                <CheckCircle className="w-4 h-4" /> 금액 확정 및 승인
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
