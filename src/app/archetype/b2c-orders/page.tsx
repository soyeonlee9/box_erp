'use client';

import { useState, useMemo } from 'react';
import { useOrderStore } from '@/store/useOrderStore';
import { StatusBadge } from '@/components/ui/Badge';
import { OrderInvoiceModal } from '@/components/ui/OrderInvoiceModal';
import { EditOrderModal } from '@/components/ui/EditOrderModal';
import { ExcelUploadModal } from '@/components/ui/ExcelUploadModal';
import { B2COrderDetailModal } from '@/components/ui/B2COrderDetailModal';
import { Search, Filter, ArrowUpDown, Calendar, Package, ChevronRight, FileDown, Paperclip, Printer, Store, FileSpreadsheet, Factory } from 'lucide-react';
import { BoxOrder, SubProcessStatus } from '@/types/BoxOrder';

type SortOption = 'newest' | 'oldest' | 'dueDateAsc' | 'dueDateDesc';

export default function B2COrderManagement() {
    const { orders, updateOrderStatus, updateOrderSubStatus, updateDeliveryInfo } = useOrderStore();

    // Filter States
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOption, setSortOption] = useState<SortOption>('newest');

    // Modal States
    const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<BoxOrder | null>(null);
    const [selectedEditOrder, setSelectedEditOrder] = useState<BoxOrder | null>(null);
    const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
    const [selectedB2COrder, setSelectedB2COrder] = useState<BoxOrder | null>(null);

    // Filtered and Sorted Data
    const processedOrders = useMemo(() => {
        let result = orders.filter(o => o.orderType === 'B2C'); // ONLY B2C ORDERS

        // 1. Search Filter (by Brand Name or Box Type)
        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            result = result.filter(
                (order) =>
                    order.brand?.toLowerCase().includes(term) ||
                    order.boxType.toLowerCase().includes(term) ||
                    order.id.toLowerCase().includes(term)
            );
        }

        // 3. Sorting
        result.sort((a, b) => {
            switch (sortOption) {
                case 'newest':
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'oldest':
                    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                case 'dueDateAsc':
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
                case 'dueDateDesc':
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
                default:
                    return 0;
            }
        });

        return result;
    }, [orders, searchTerm, sortOption]);

    const getUrgencyLevel = (dueDate?: string, status?: string) => {
        if (!dueDate || status === '생산 완료') return null;
        const diffDays = Math.ceil((new Date(dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return <span className="text-red-500 font-bold bg-red-50 px-2 py-0.5 rounded text-xs ml-2">지연됨</span>;
        if (diffDays <= 3) return <span className="text-orange-500 font-bold bg-orange-50 px-2 py-0.5 rounded text-xs ml-2">긴급 (D-{diffDays})</span>;
        return <span className="text-gray-500 text-xs ml-2">D-{diffDays}</span>;
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b pb-5">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                        <Store className="w-6 h-6 text-blue-600" />
                        B2C (외부채널) 발주 관리
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">고도몰, 스마트스토어 등 외부 채널에서 들어온 자동화 발주를 관리합니다.</p>
                </div>

            </div>

            {/* 필터 컨트롤 패널 */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">

                    {/* 1. 검색 바 (Brand, BoxType, ID) */}
                    <div className="md:col-span-5 relative">
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">검색어</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="브랜드명, 박스 종류, 주문번호..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                            />
                        </div>
                    </div>

                    <div className="md:col-span-3">
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">정렬 기준</label>
                        <div className="relative">
                            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <select
                                value={sortOption}
                                onChange={(e) => setSortOption(e.target.value as SortOption)}
                                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium appearance-none"
                            >
                                <option value="newest">최근 주문순</option>
                                <option value="oldest">오래된 주문순</option>
                                <option value="dueDateAsc">납기일 임박순</option>
                                <option value="dueDateDesc">납기일 여유순</option>
                            </select>
                        </div>
                    </div>

                </div>
            </div>

            {/* 엑셀 스타일 상세 테이블 */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 p-5 border-b border-gray-200">
                    <button
                        onClick={() => setIsExcelModalOpen(true)}
                        className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl text-sm transition-colors shadow-sm flex items-center gap-2"
                    >
                        <FileSpreadsheet className="w-4 h-4" />
                        엑셀 일괄 등록
                    </button>
                    <div className="bg-white border text-blue-700 font-bold border-gray-200 rounded-xl px-4 py-2 text-sm flex gap-1 shadow-sm h-[42px] items-center">
                        총 {processedOrders.length}건 검색됨
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full whitespace-nowrap">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                <th className="px-6 py-4">주문/브랜드 정보</th>
                                <th className="px-6 py-4">사양 및 수량</th>
                                <th className="px-6 py-4">디자인 파일</th>
                                <th className="px-6 py-4">납기일 / 접수일</th>
                                <th className="px-6 py-4">담당 공장</th>
                                <th className="px-6 py-4">상태</th>
                                <th className="px-6 py-4 text-right">기능</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {processedOrders.length > 0 ? (
                                processedOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded w-max mb-1 flex items-center gap-2">
                                                    {order.id}
                                                    {order.isSample && (
                                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800 border border-amber-200">
                                                            샘플
                                                        </span>
                                                    )}
                                                </span>
                                                <span className="font-bold text-gray-900 text-sm">
                                                    {order.b2cInfo?.ordererName || '알 수 없음'}
                                                </span>
                                                <div className="flex gap-1 mt-1">
                                                    <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded border border-blue-100 text-[10px] font-bold flex items-center gap-1 w-max">
                                                        <Store className="w-2.5 h-2.5" />
                                                        {order.b2cInfo?.b2cOrderId || 'B2C (외부채널)'}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-800 text-sm mb-1">
                                                    {order.boxType}
                                                </span>
                                                {(order.paperType || order.coating) && (
                                                    <div className="text-[11px] text-gray-500 mt-1 space-y-0.5">
                                                        {order.paperType && <p>· 재질: <span className="font-medium">{order.paperType}</span></p>}
                                                        {order.coating && <p>· 코팅: <span className="font-medium">{order.coating}</span></p>}
                                                    </div>
                                                )}
                                                <span className="text-sm font-extrabold text-indigo-600 mt-2 bg-indigo-50/50 w-max px-2 py-0.5 rounded">
                                                    수량: {order.quantity.toLocaleString()} <span className="text-[11px] font-medium opacity-80">{order.unit || '개'}</span>
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {order.designFileUrl ? (
                                                <a
                                                    href={order.designFileUrl}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white hover:bg-black rounded-lg text-xs font-bold shadow-sm transition-colors group/btn"
                                                >
                                                    <FileDown className="w-3.5 h-3.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                                                    파일 열기
                                                </a>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-400 rounded-lg text-xs font-bold border border-gray-200">
                                                    <Paperclip className="w-3.5 h-3.5" />
                                                    미등록
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center text-sm font-medium text-gray-900">
                                                    <Calendar className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                                                    {order.dueDate ? order.dueDate : <span className="text-gray-400">미지정</span>}
                                                    {getUrgencyLevel(order.dueDate, order.status)}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    접수: {new Date(order.createdAt).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {order.assignedTo ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">
                                                    <Factory className="w-3 h-3 text-gray-500" />
                                                    {order.assignedTo}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-red-50 text-red-600 border border-red-100">
                                                    미할당
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-2">
                                                <StatusBadge status={order.status} size="md" />
                                                {order.status === '생산 중' && (
                                                    <div className="flex items-center mt-1 bg-blue-50/50 rounded-lg p-1.5 border border-blue-100 w-max shadow-sm">
                                                        <span className="text-[10px] font-bold text-blue-600 mr-2 uppercase tracking-wide">공정</span>
                                                        <select
                                                            value={order.subStatus || ''}
                                                            onChange={(e) => updateOrderSubStatus(order.id, e.target.value as SubProcessStatus)}
                                                            className="text-xs font-bold text-gray-700 bg-white border border-gray-200 rounded py-1 px-2 focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer"
                                                        >
                                                            <option value="원단 입고">원단 입고</option>
                                                            <option value="인쇄 중">인쇄 중</option>
                                                            <option value="코팅/가공 중">코팅/가공 중</option>
                                                            <option value="검수 중">검수 중</option>
                                                            <option value="출고 대기">출고 대기</option>
                                                        </select>
                                                    </div>
                                                )}
                                                {order.status === '생산 완료' && (
                                                    <div className="flex flex-col text-xs mt-1 bg-gray-50 border border-gray-100 p-2 rounded-lg min-w-[180px]">
                                                        <div className="flex items-center gap-1.5 text-gray-700 mb-1.5">
                                                            <span className="font-bold text-gray-500 shrink-0">배송:</span><select
                                                                value={order.deliveryMethod || ''}
                                                                onChange={(e) => updateDeliveryInfo(order.id, e.target.value, order.trackingNumber)}
                                                                className="flex-1 min-w-0 bg-white border border-gray-200 rounded px-1.5 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                            >
                                                                <option value="">방식 선택</option>
                                                                <option value="택배 (CJ대한통운)">택배 (CJ대한통운)</option>
                                                                <option value="택배 (로젠택배)">택배 (로젠택배)</option>
                                                                <option value="용달 (다마스)">용달 (다마스)</option>
                                                                <option value="용달 (1톤 트럭)">용달 (1톤 트럭)</option>
                                                                <option value="퀵서비스">퀵서비스</option>
                                                                <option value="협력사 직접 납품">협력사 직접 납품</option>
                                                                <option value="방문 수령">방문 수령</option>
                                                            </select>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 text-gray-700">
                                                            <span className="font-bold text-gray-500 shrink-0">정보:</span>
                                                            <input
                                                                type="text"
                                                                placeholder="송장번호/기사연락처"
                                                                value={order.trackingNumber || ''}
                                                                onChange={(e) => updateDeliveryInfo(order.id, order.deliveryMethod || '', e.target.value)}
                                                                className="flex-1 min-w-0 bg-white border border-gray-200 rounded px-1.5 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex flex-col items-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setSelectedInvoiceOrder(order)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg text-xs transition-colors"
                                                >
                                                    <Printer className="w-3.5 h-3.5" />
                                                    발주서
                                                </button>
                                                <button
                                                    onClick={() => setSelectedB2COrder(order)}
                                                    className="text-blue-500 hover:text-blue-800 text-xs font-bold transition-colors underline mr-1"
                                                >
                                                    B2C 상세
                                                </button>
                                                <button
                                                    onClick={() => setSelectedEditOrder(order)}
                                                    className="text-gray-500 hover:text-indigo-800 text-xs font-bold transition-colors underline mr-1"
                                                >
                                                    수정
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center justify-center text-gray-500">
                                            <Filter className="w-12 h-12 text-gray-300 mb-3" />
                                            <p className="text-lg font-bold text-gray-900">검색 결과가 없습니다.</p>
                                            <p className="text-sm mt-1">필터 조건을 변경하거나 검색어를 비워보세요.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <ExcelUploadModal
                    isOpen={isExcelModalOpen}
                    onClose={() => setIsExcelModalOpen(false)}
                />
                <OrderInvoiceModal
                    order={selectedInvoiceOrder}
                    isOpen={!!selectedInvoiceOrder}
                    onClose={() => setSelectedInvoiceOrder(null)}
                />
                <EditOrderModal
                    order={selectedEditOrder}
                    isOpen={!!selectedEditOrder}
                    onClose={() => setSelectedEditOrder(null)}
                />
                <B2COrderDetailModal
                    order={selectedB2COrder}
                    isOpen={!!selectedB2COrder}
                    onClose={() => setSelectedB2COrder(null)}
                />
            </div>
        </div>
    );
}
