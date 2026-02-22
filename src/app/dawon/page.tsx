'use client';

import { useOrderStore } from '@/store/useOrderStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { StatusBadge } from '@/components/ui/Badge';

export default function DawonDashboard() {
    const { setRoleForPrototype, user } = useAuthStore();
    const { orders, updateOrderStatus, updateDeliveryInfo } = useOrderStore();
    const router = useRouter();

    useEffect(() => {
        if (!user || user.role !== 'DAWON') {
            setRoleForPrototype('DAWON');
        }
    }, [user, setRoleForPrototype]);

    // '다원테트라' 앞으로 할당된 데이터만 필터링
    const dawonOrders = orders.filter(order => order.assignedTo === '다원테트라');

    const pendingCount = dawonOrders.filter(o => o.status === '발주 대기').length;
    const productionCount = dawonOrders.filter(o => o.status === '생산 중').length;
    const completedCount = dawonOrders.filter(o => o.status === '생산 완료').length;

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-12">
            <div className="flex justify-between items-center pb-4 border-b border-gray-200 relative">
                <div className="absolute -top-14 -left-4 md:hidden">
                    <button onClick={() => router.push('/')} className="px-3 py-1.5 bg-white rounded-lg shadow-sm text-xs font-medium text-gray-500">&larr; 홈</button>
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">다원테트라 생산 워크보드</h1>
                    <p className="text-sm text-gray-500 mt-1">본사에서 할당된 박스 발주 건을 확인하고 생산 상태를 변경합니다.</p>
                </div>
            </div>

            {/* 1. 상단 요약 현황 보드 */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-200 flex flex-col">
                    <span className="text-sm text-gray-500 font-bold mb-1">총 할당 물량</span>
                    <span className="text-3xl font-extrabold text-gray-900">{dawonOrders.length}<span className="text-lg text-gray-400 font-medium ml-1">건</span></span>
                </div>
                <div className="bg-yellow-50 p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-yellow-200 flex flex-col">
                    <span className="text-sm text-yellow-800 font-bold mb-1 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-yellow-500"></span> 대기 중
                    </span>
                    <span className="text-3xl font-extrabold text-yellow-900">{pendingCount}<span className="text-lg text-yellow-700 font-medium ml-1">건</span></span>
                </div>
                <div className="bg-blue-50 p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-blue-200 flex flex-col">
                    <span className="text-sm text-blue-800 font-bold mb-1 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> 생산 가동 중
                    </span>
                    <span className="text-3xl font-extrabold text-blue-900">{productionCount}<span className="text-lg text-blue-700 font-medium ml-1">건</span></span>
                </div>
                <div className="bg-green-50 p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-green-200 flex flex-col">
                    <span className="text-sm text-green-800 font-bold mb-1 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span> 생산 완료
                    </span>
                    <span className="text-3xl font-extrabold text-green-900">{completedCount}<span className="text-lg text-green-700 font-medium ml-1">건</span></span>
                </div>
            </div>

            {/* 2. 할당된 발주 리스트 (Card 형태) */}
            <h2 className="text-lg font-bold text-gray-800 mt-10 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                작업 지시서 목록
            </h2>

            <div className="grid grid-cols-1 gap-4">
                {dawonOrders.map((order) => (
                    <div key={order.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6">

                        {/* 좌측 정보 영역 */}
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="text-sm font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md tracking-wide flex items-center gap-2">
                                    {order.id}
                                    {order.isSample && (
                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800 border border-amber-200">
                                            샘플
                                        </span>
                                    )}
                                </span>
                                <StatusBadge status={order.status} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-1">{order.boxType}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-500 font-medium mt-3">
                                <span className="flex items-center gap-1.5">
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                                    목표 수량: <span className="text-gray-900 font-bold">{order.quantity.toLocaleString()} {order.unit || '개'}</span>
                                </span>
                                <span className="text-gray-300">|</span>
                                <span className="flex items-center gap-1.5">
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    수신일: {new Date(order.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        {/* 우측 액션 버튼 영역 */}
                        <div className="flex flex-col sm:flex-row gap-3 min-w-[200px] border-t border-gray-100 pt-4 md:border-0 md:pt-0">
                            {order.status === '발주 대기' && (
                                <button
                                    onClick={() => updateOrderStatus(order.id, '생산 중')}
                                    className="w-full px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-sm hover:shadow-md active:scale-[0.98] flex justify-center items-center gap-2"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    작업 시작하기
                                </button>
                            )}

                            {order.status === '생산 중' && (
                                <button
                                    onClick={() => updateOrderStatus(order.id, '생산 완료')}
                                    className="w-full px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-sm hover:shadow-md active:scale-[0.98] flex justify-center items-center gap-2"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    작업 완료 처리
                                </button>
                            )}

                            {order.status === '생산 완료' && (
                                <div className="flex flex-col gap-2 w-full">
                                    <div className="w-full px-6 py-3 bg-gray-50 text-gray-500 font-bold rounded-xl flex justify-center items-center gap-2 border border-gray-200">
                                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        생산 완료 및 보고됨
                                    </div>
                                    <div className="flex flex-col text-xs bg-gray-50 border border-gray-200 p-3 rounded-xl mt-1 space-y-2">
                                        <div className="flex items-center gap-2 text-gray-700">
                                            <span className="font-bold text-gray-500 shrink-0 min-w-10">배송:</span>
                                            <select
                                                value={order.deliveryMethod || ''}
                                                onChange={(e) => updateDeliveryInfo(order.id, e.target.value, order.trackingNumber)}
                                                className="flex-1 w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                                        <div className="flex items-center gap-2 text-gray-700">
                                            <span className="font-bold text-gray-500 shrink-0 min-w-10">정보:</span>
                                            <input
                                                type="text"
                                                placeholder="송장번호/기사연락처 입력"
                                                value={order.trackingNumber || ''}
                                                onChange={(e) => updateDeliveryInfo(order.id, order.deliveryMethod || '', e.target.value)}
                                                className="flex-1 w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {dawonOrders.length === 0 && (
                    <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 border-dashed">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">현재 할당된 발주 건이 없습니다</h3>
                        <p className="text-gray-500 text-sm">아키타입 시스템에서 발주를 배정하면 이곳에 즉시 표시됩니다.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
