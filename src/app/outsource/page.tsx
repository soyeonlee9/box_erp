'use client';

import { useOrderStore } from '@/store/useOrderStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { StatusBadge } from '@/components/ui/Badge';

export default function OutsourceDashboard() {
    const { setRoleForPrototype, user } = useAuthStore();
    const { orders, updateOrderStatus, updateDeliveryInfo } = useOrderStore();
    const router = useRouter();

    useEffect(() => {
        if (!user || user.role !== 'OUTSOURCE') {
            setRoleForPrototype('OUTSOURCE');
        }
    }, [user, setRoleForPrototype]);

    // '외주공장' 앞으로 할당된 데이터만 필터링
    const outsourceOrders = orders.filter(order => order.assignedTo === '외주공장');

    const activeOrders = outsourceOrders.filter(o => o.status !== '생산 완료');
    const completedOrders = outsourceOrders.filter(o => o.status === '생산 완료');

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-20">
            <div className="flex justify-between items-center pb-4 border-b border-gray-200 relative mb-4">
                <div className="absolute -top-14 -left-4 md:hidden">
                    <button onClick={() => router.push('/')} className="px-3 py-1.5 bg-white rounded-lg shadow-sm text-xs font-medium text-gray-500">&larr; 홈</button>
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">외주 공장 작업 지시서</h1>
                    <p className="text-sm text-gray-500 mt-1">할당된 작업을 모바일에서도 쉽게 확인하고 완료 처리하세요.</p>
                </div>
            </div>

            {/* 모바일 친화적 요약 뱃지 */}
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 sm:px-0 sm:mx-0 snap-x">
                <div className="snap-start flex-shrink-0 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-md min-w-[140px] flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
                        {outsourceOrders.length}
                    </div>
                    <span className="font-medium text-sm">전체 할당</span>
                </div>
                <div className="snap-start flex-shrink-0 bg-blue-600 text-white px-5 py-3 rounded-2xl shadow-md min-w-[140px] flex items-center gap-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-white opacity-10 rounded-full -mr-4 -mt-4"></div>
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
                        {activeOrders.length}
                    </div>
                    <span className="font-medium text-sm">진행 필요</span>
                </div>
                <div className="snap-start flex-shrink-0 bg-gray-100 text-gray-800 px-5 py-3 rounded-2xl border border-gray-200 min-w-[140px] flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl font-bold text-gray-900 shadow-sm">
                        {completedOrders.length}
                    </div>
                    <span className="font-medium text-sm">완료됨</span>
                </div>
            </div>

            <div className="mt-8">
                <h2 className="text-lg font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                    현재 진행 대기/중 작업
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {activeOrders.map((order) => (
                        <div key={order.id} className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 flex flex-col h-full transform transition-transform hover:-translate-y-1">

                            {/* 카드 상단: 상태 및 주문번호 */}
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <span className="text-sm font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg flex items-center gap-2">
                                        {order.id}
                                        {order.isSample && (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800 border border-amber-200">
                                                샘플
                                            </span>
                                        )}
                                    </span>
                                </div>
                                <StatusBadge status={order.status} size="lg" />
                            </div>

                            {/* 카드 중단: 작업 내용 (가장 큰 글씨) */}
                            <div className="flex-1 mb-6">
                                <h3 className="text-2xl font-black text-gray-900 leading-tight mb-2 tracking-tight line-clamp-2">
                                    {order.boxType}
                                </h3>
                                <p className="text-3xl font-extrabold text-indigo-600 mt-4">
                                    {order.quantity.toLocaleString()} <span className="text-lg text-gray-500 font-medium ml-1">{order.unit || '개'} 제작</span>
                                </p>
                                <p className="text-sm text-gray-400 font-medium mt-3">
                                    접수일: {new Date(order.createdAt).toLocaleDateString()}
                                </p>
                            </div>

                            {/* 카드 하단: 엄청 큰 액션 버튼 */}
                            <div className="mt-auto pt-4 border-t border-gray-100">
                                {order.status === '발주 대기' && (
                                    <button
                                        onClick={() => updateOrderStatus(order.id, '생산 중')}
                                        className="w-full py-4 bg-gray-900 hover:bg-black text-white text-lg font-black rounded-2xl shadow-md active:scale-[0.98] transition-all flex justify-center items-center gap-2"
                                    >
                                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                                        작업 시작
                                    </button>
                                )}

                                {order.status === '생산 중' && (
                                    <button
                                        onClick={() => updateOrderStatus(order.id, '생산 완료')}
                                        className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white text-xl font-black rounded-2xl shadow-[0_4px_14px_0_rgb(16,185,129,0.39)] active:scale-[0.98] transition-all flex justify-center items-center gap-2 animate-pulse hover:animate-none"
                                    >
                                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                        생산 완료 처리
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}

                    {activeOrders.length === 0 && (
                        <div className="col-span-full bg-gray-50 rounded-3xl p-10 text-center border-2 border-dashed border-gray-200">
                            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                                <span className="text-4xl">🎉</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">진행할 작업이 없습니다!</h3>
                            <p className="text-gray-500">모든 작업이 완료되었거나 새 작업이 아직 할당되지 않았습니다.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* 완료된 작업 내역 (선택적) */}
            {completedOrders.length > 0 && (
                <div className="mt-12">
                    <h2 className="text-lg font-bold text-gray-500 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        최근 완료된 작업 내역
                    </h2>
                    <div className="space-y-3">
                        {completedOrders.map((order) => (
                            <div key={order.id} className="bg-white p-5 rounded-2xl border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_2px_10px_rgb(0,0,0,0.02)] relative overflow-hidden group hover:border-gray-300 transition-colors">
                                {/* 장식용 우측 상단 삼각형 그라데이션 */}
                                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-green-50 to-transparent -z-10"></div>

                                <div className="flex items-start sm:items-center gap-4">
                                    <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-green-600 shrink-0 shadow-inner">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-bold text-gray-400">주문번호: {order.id}</span>
                                            {order.isSample && (
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800 border border-amber-200">
                                                    샘플
                                                </span>
                                            )}
                                        </div>
                                        <p className="font-extrabold text-gray-900 text-lg leading-tight">{order.boxType}</p>
                                        <p className="text-sm text-gray-500 font-medium mt-1">{order.quantity.toLocaleString()} {order.unit || '개'}</p>
                                    </div>
                                </div>

                                {/* 배송 정보 등록 영역 */}
                                <div className="flex-1 w-full sm:w-auto sm:max-w-xs bg-gray-50/80 rounded-xl p-3 border border-gray-100 relative">
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-2 bg-white px-2">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">배송 정보</span>
                                    </div>
                                    <div className="space-y-2 mt-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-gray-500 shrink-0 w-8">방식</span>
                                            <select
                                                value={order.deliveryMethod || ''}
                                                onChange={(e) => updateDeliveryInfo(order.id, e.target.value, order.trackingNumber)}
                                                className="flex-1 w-full text-xs bg-white border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                                            >
                                                <option value="">(선택)</option>
                                                <option value="택배 (CJ대한통운)">택배 (CJ대한통운)</option>
                                                <option value="택배 (로젠택배)">택배 (로젠택배)</option>
                                                <option value="용달 (다마스)">용달 (다마스)</option>
                                                <option value="용달 (1톤 트럭)">용달 (1톤 트럭)</option>
                                                <option value="퀵서비스">퀵서비스</option>
                                                <option value="협력사 직접 납품">직접 납품</option>
                                                <option value="방문 수령">방문 수령</option>
                                            </select>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-gray-500 shrink-0 w-8">정보</span>
                                            <input
                                                type="text"
                                                placeholder="송장번호/연락처"
                                                value={order.trackingNumber || ''}
                                                onChange={(e) => updateDeliveryInfo(order.id, order.deliveryMethod || '', e.target.value)}
                                                className="flex-1 w-full text-xs bg-white border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow placeholder:text-gray-300"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
