'use client';

import { BoxOrder } from '@/types/BoxOrder';
import { Printer, X } from 'lucide-react';
import { useEffect } from 'react';

interface OrderInvoiceModalProps {
    order: BoxOrder | null;
    isOpen: boolean;
    onClose: () => void;
}

export function OrderInvoiceModal({ order, isOpen, onClose }: OrderInvoiceModalProps) {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [isOpen]);

    if (!isOpen || !order) return null;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-6 print:p-0 print:bg-white print:block">
            <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl relative print:max-h-none print:shadow-none print:w-full print:rounded-none">

                {/* Modal Header - Hidden in Print */}
                <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b px-6 py-4 flex justify-between items-center print:hidden z-10">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Printer className="w-5 h-5" /> 발주서 미리보기
                    </h2>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handlePrint}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-sm transition-colors text-sm"
                        >
                            PDF 저장 / 인쇄하기
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Printable Area */}
                <div className="p-8 sm:p-12 print:p-0">

                    <div className="flex justify-between items-start border-b-2 border-gray-900 pb-6 mb-8">
                        <div>
                            <h1 className="text-4xl font-black text-gray-900 tracking-tight">작 업 지 시 서</h1>
                            <p className="text-gray-500 mt-2 font-medium">Box Factory ERP System</p>
                        </div>
                        <div className="text-right text-sm">
                            <p className="mb-1"><span className="text-gray-500 font-bold inline-block w-16 text-left">발주일자:</span> {new Date().toLocaleDateString()}</p>
                            <p className="mb-1"><span className="text-gray-500 font-bold inline-block w-16 text-left">주문번호:</span> <span className="font-bold text-indigo-700">{order.id}</span></p>
                            <p className="mb-0"><span className="text-gray-500 font-bold inline-block w-16 text-left">발신처:</span> 아키타입 (본사)</p>
                        </div>
                    </div>

                    <div className="mb-8">
                        <h3 className="text-lg font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4 bg-gray-50 px-3 py-2">수신처 정보</h3>
                        <table className="w-full text-sm border-collapse">
                            <tbody>
                                <tr className="border-b border-gray-100">
                                    <td className="py-3 px-4 w-1/4 bg-gray-50 font-bold text-gray-600">수신 파트너</td>
                                    <td className="py-3 px-4 font-bold text-gray-900">{order.assignedTo || '미정'}</td>
                                </tr>
                                <tr>
                                    <td className="py-3 px-4 w-1/4 bg-gray-50 font-bold text-gray-600">납기 예정일</td>
                                    <td className="py-3 px-4 font-bold text-red-600">{order.dueDate ? new Date(order.dueDate).toLocaleDateString() : '협의 필요'}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="mb-8">
                        <h3 className="text-lg font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4 bg-gray-50 px-3 py-2">제품 사양 및 상세 정보</h3>
                        <table className="w-full text-sm border-collapse border border-gray-200">
                            <thead>
                                <tr className="bg-gray-100 border-b border-gray-200">
                                    <th className="py-3 px-4 text-left font-bold text-gray-700 w-1/4 max-w-[120px]">항목</th>
                                    <th className="py-3 px-4 text-left font-bold text-gray-700">내용</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b border-gray-200">
                                    <td className="py-3 px-4 font-bold text-gray-600 bg-gray-50 border-r border-gray-200">브랜드명 (고객사)</td>
                                    <td className="py-3 px-4 font-bold text-gray-900">{order.brand || '-'}</td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-3 px-4 font-bold text-gray-600 bg-gray-50 border-r border-gray-200">박스 종류/규격</td>
                                    <td className="py-3 px-4 font-bold text-gray-900 text-lg">{order.boxType}</td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-3 px-4 font-bold text-gray-600 bg-gray-50 border-r border-gray-200">제작 수량</td>
                                    <td className="py-3 px-4 font-black text-blue-700 text-xl">{order.quantity.toLocaleString()} <span className="text-base text-blue-600/80">{order.unit || 'EA'}</span></td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-3 px-4 font-bold text-gray-600 bg-gray-50 border-r border-gray-200">종이 재질 (원단)</td>
                                    <td className="py-3 px-4 font-medium text-gray-800">{order.paperType || '별도 첨부된 시방서 참조'}</td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-3 px-4 font-bold text-gray-600 bg-gray-50 border-r border-gray-200">코팅/후가공</td>
                                    <td className="py-3 px-4 font-medium text-gray-800">{order.coating || '없음 / 시방서 참조'}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-12 text-center text-gray-500 text-sm">
                        <p className="mb-2">위와 같이 박스 제작 작업을 발주하오니, 기일 내에 차질 없이 납품하여 주시기 바랍니다.</p>
                        <p className="font-bold">주식회사 아키타입</p>
                    </div>

                </div>
            </div>

            {/* 
        Print specific styles 
        This is needed to ensure the modal takes up the full page when printing 
      */}
            <style dangerouslySetInnerHTML={{
                __html: `
        @media print {
          body * {
            visibility: hidden;
          }
          .fixed.inset-0.z-50 {
            position: absolute;
            left: 0;
            top: 0;
            margin: 0;
            padding: 0;
            min-height: 100vh;
            width: 100%;
          }
          .fixed.inset-0.z-50, .fixed.inset-0.z-50 * {
            visibility: visible;
          }
        }
      `}} />
        </div>
    );
}
