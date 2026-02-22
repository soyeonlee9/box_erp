'use client';

import { useOrderStore } from '@/store/useOrderStore';
import { useFactoryStore } from '@/store/useFactoryStore';
import { useSpecMasterStore } from '@/store/useSpecMasterStore';
import { useCommonCodeStore } from '@/store/useCommonCodeStore';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'next/navigation';
import { StatusBadge } from '@/components/ui/Badge';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function ArchetypeDashboard() {
    const { setRoleForPrototype, user } = useAuthStore();
    const router = useRouter();

    const { orders, addOrder, updateOrderStatus } = useOrderStore();
    const { factories } = useFactoryStore();
    const { specs } = useSpecMasterStore();
    const { getCodesByGroup } = useCommonCodeStore();
    const { getLowStockItems } = useInventoryStore();

    // 활성화된 사양 및 공통코드 필터링
    const activeSpecs = specs.filter(s => s.isActive);
    const boxTypes = activeSpecs.filter(s => s.category === 'boxType');
    const paperTypes = activeSpecs.filter(s => s.category === 'paper');
    const coatings = activeSpecs.filter(s => s.category === 'coating');

    const unitCodes = getCodesByGroup('UNIT').filter(c => c.isActive);
    const defaultUnit = unitCodes.length > 0 ? unitCodes[0].displayName : '개';

    // Default to first factory if available, or empty string
    const defaultFactory = factories.length > 0 ? factories[0].name : '';
    const [newOrder, setNewOrder] = useState({
        boxType: '',
        quantity: 100,
        unit: defaultUnit,
        assignedTo: defaultFactory,
        paperType: '',
        coating: '',
        isSample: false
    });

    useEffect(() => {
        if (!user || user.role !== 'ARCHETYPE') {
            setRoleForPrototype('ARCHETYPE');
        }
    }, [user, setRoleForPrototype]);

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newOrder.boxType) return;
        addOrder({
            ...newOrder,
            status: '발주 대기',
            brand: '아키타입 샘플', // 임시 브랜드 시연용
        });
        setNewOrder({
            boxType: '',
            quantity: 100,
            unit: defaultUnit,
            assignedTo: defaultFactory,
            paperType: '',
            coating: '',
            isSample: false
        });

        // Add a simple visual feedback
        const btn = document.getElementById('submit-btn');
        if (btn) {
            btn.innerText = '✅ 등록 완료!';
            btn.classList.add('bg-green-600', 'hover:bg-green-700');
            setTimeout(() => {
                btn.innerText = '발주 등록하기';
                btn.classList.remove('bg-green-600', 'hover:bg-green-700');
            }, 2000);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-12">
            <div className="flex justify-between items-center pb-4 border-b border-gray-200 relative">
                <div className="absolute -top-14 -left-4 md:hidden">
                    <button onClick={() => router.push('/')} className="px-3 py-1.5 bg-white rounded-lg shadow-sm text-xs font-medium text-gray-500">&larr; 홈</button>
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">본사 대시보드 (아키타입)</h1>
                    <p className="text-sm text-gray-500 mt-1">새로운 발주를 스케줄링하고 전체 공장의 현황을 모니터링합니다.</p>
                </div>
            </div>

            {/* 재고 부족 알림 배너 */}
            {getLowStockItems().length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm animate-in fade-in slide-in-from-top-4">
                    <div className="flex items-start gap-3">
                        <div className="bg-red-100 p-2 rounded-xl">
                            <AlertTriangle className="w-6 h-6 text-red-600" />
                        </div>
                        <div>
                            <h3 className="text-red-900 font-bold text-base">재고 부족 경고</h3>
                            <p className="text-red-700 text-sm mt-0.5">
                                <span className="font-extrabold">{getLowStockItems().length}개</span>의 품목이 안전 재고 수치 이하로 떨어졌습니다. 발주 또는 생산 일정을 확인해주세요.
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/archetype/inventory"
                        className="flex-shrink-0 flex items-center justify-center gap-1.5 px-5 py-2.5 bg-white border border-red-200 hover:bg-red-50 text-red-700 font-bold rounded-xl shadow-sm transition-colors text-sm w-full md:w-auto"
                    >
                        재고 관리로 이동
                        <ChevronRight className="w-4 h-4" />
                    </Link>
                </div>
            )}

            {/* 1. 신규 발주 등록 폼 */}
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
                    <h2 className="font-bold text-blue-900 flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        새로운 박스 발주 등록
                    </h2>
                </div>
                <form onSubmit={handleAddSubmit} className="p-6">
                    {/* Add Sample Toggle Section */}
                    <div className="mb-6 pb-6 border-b border-gray-100">
                        <label className="block text-sm font-bold text-gray-700 mb-3">🏷️ 발주 유형 선택</label>
                        <div className="flex bg-gray-100 p-1 rounded-xl w-full max-w-sm">
                            <button
                                type="button"
                                onClick={() => setNewOrder({ ...newOrder, isSample: false })}
                                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${!newOrder.isSample
                                    ? 'bg-white text-blue-700 shadow-sm border border-gray-200'
                                    : 'text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                본 발주 (양산)
                            </button>
                            <button
                                type="button"
                                onClick={() => setNewOrder({ ...newOrder, isSample: true })}
                                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${newOrder.isSample
                                    ? 'bg-amber-100 text-amber-800 shadow-sm border border-amber-200'
                                    : 'text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                샘플 발주 (단순 공정)
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        <div className="md:col-span-4">
                            <label className="block text-sm font-bold text-gray-700 mb-2">📦 박스 형태 (규격)</label>

                            {boxTypes.length > 0 ? (
                                <select
                                    required
                                    value={newOrder.boxType}
                                    onChange={e => setNewOrder({ ...newOrder, boxType: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm bg-white"
                                >
                                    <option value="" disabled>박스 형태를 선택하세요</option>
                                    {boxTypes.map(spec => (
                                        <option key={spec.id} value={spec.name}>{spec.name}</option>
                                    ))}
                                    <option value="직접입력">기타 (직접 입력)</option>
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    required
                                    value={newOrder.boxType}
                                    onChange={e => setNewOrder({ ...newOrder, boxType: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                                    placeholder="예: A형 골판지 상자 (500x400x300)"
                                />
                            )}
                        </div>

                        <div className="md:col-span-4">
                            <label className="block text-sm font-bold text-gray-700 mb-2">📄 종이 재질 (원단)</label>
                            <select
                                value={newOrder.paperType}
                                onChange={e => setNewOrder({ ...newOrder, paperType: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm bg-white"
                            >
                                <option value="">재질 미확정 (추후 협의)</option>
                                {paperTypes.map(spec => (
                                    <option key={spec.id} value={spec.name}>{spec.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-4">
                            <label className="block text-sm font-bold text-gray-700 mb-2">✨ 후가공 (코팅 옵션)</label>
                            <select
                                value={newOrder.coating}
                                onChange={e => setNewOrder({ ...newOrder, coating: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm bg-white"
                            >
                                <option value="">가공 미확정 (추후 협의)</option>
                                {coatings.map(spec => (
                                    <option key={spec.id} value={spec.name}>{spec.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-6">
                            <label className="block text-sm font-bold text-gray-700 mb-2">🔢 발주 수량 및 단위</label>
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    min="1"
                                    required
                                    value={newOrder.quantity}
                                    onChange={e => setNewOrder({ ...newOrder, quantity: parseInt(e.target.value) || 0 })}
                                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                                    placeholder="수량 입력"
                                />
                                <select
                                    value={newOrder.unit}
                                    onChange={e => setNewOrder({ ...newOrder, unit: e.target.value })}
                                    className="w-1/3 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm bg-gray-50 font-medium"
                                >
                                    {unitCodes.map(code => (
                                        <option key={code.id} value={code.displayName}>{code.displayName}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="md:col-span-6">
                            <label className="block text-sm font-bold text-gray-700 mb-2">🏭 담당 공장 할당</label>
                            <select
                                value={newOrder.assignedTo || ''}
                                onChange={e => setNewOrder({ ...newOrder, assignedTo: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm bg-white"
                            >
                                {factories.map(f => (
                                    <option key={f.id} value={f.name}>{f.name}</option>
                                ))}
                                <option value="">미할당 (추후 결정)</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end pt-4 border-t border-gray-50">
                        <button
                            id="submit-btn"
                            type="submit"
                            className="px-8 py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                        >
                            발주 등록하기
                        </button>
                    </div>
                </form>
            </div>

            {/* 2. 전체 공장 발주 현황 대시보드 표 */}
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden mt-8">
                <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/80 flex justify-between items-center">
                    <h2 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                        전체 발주 및 생산 현황 보드
                    </h2>
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full border border-blue-200">
                        진행 중: {orders.filter(o => o.status !== '생산 완료').length}건
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 tracking-wider">
                                <th className="px-6 py-4 font-bold">주문번호</th>
                                <th className="px-6 py-4 font-bold">박스 종류</th>
                                <th className="px-6 py-4 font-bold">수량</th>
                                <th className="px-6 py-4 font-bold">할당 공장</th>
                                <th className="px-6 py-4 font-bold">진행 상황 및 배송</th>
                                <th className="px-6 py-4 font-bold text-right">긴급 작업</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {orders.map((order) => (
                                <tr key={order.id} className={`hover:bg-blue-50/30 transition-colors group ${order.isSample ? 'bg-amber-50/20' : ''}`}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                        {order.id}
                                        {order.isSample && (
                                            <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800 border border-amber-200">
                                                샘플
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-700">{order.boxType}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">
                                        {order.quantity.toLocaleString()} <span className="text-gray-500 font-medium text-xs ml-0.5">{order.unit || '개'}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`text-sm font-bold px-2 py-1 rounded-md ${order.assignedTo
                                            ? 'bg-indigo-50 text-indigo-700'
                                            : 'text-gray-400 bg-gray-50'
                                            }`}>
                                            {order.assignedTo || '미할당'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-col gap-2">
                                            <StatusBadge status={order.status} />
                                            {order.status === '생산 완료' && order.deliveryMethod && (
                                                <div className="flex flex-col text-xs mt-1 bg-gray-50 border border-gray-100 p-2 rounded-lg w-max">
                                                    <div className="flex items-center gap-1.5 text-gray-700">
                                                        <span className="font-bold text-gray-500">배송:</span>
                                                        <span className="font-medium">{order.deliveryMethod}</span>
                                                    </div>
                                                    {order.trackingNumber && (
                                                        <div className="flex items-center gap-1.5 text-gray-700 mt-1">
                                                            <span className="font-bold text-gray-500">정보:</span>
                                                            <span className="font-medium">{order.trackingNumber}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                        {order.status === '발주 대기' && (
                                            <button
                                                onClick={() => updateOrderStatus(order.id, '생산 중')}
                                                className="text-white bg-gray-800 hover:bg-black px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm opacity-0 group-hover:opacity-100"
                                                title="본사 직권으로 생산 강제 시작"
                                            >
                                                강제 생산시작
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {orders.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-16 text-center">
                                        <div className="flex flex-col items-center justify-center text-gray-400">
                                            <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
                                            <p className="text-sm font-medium text-gray-500">등록된 발주 건이 없습니다.</p>
                                            <p className="text-xs text-gray-400 mt-1">상단의 폼을 통해 첫 발주를 등록해보세요.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
