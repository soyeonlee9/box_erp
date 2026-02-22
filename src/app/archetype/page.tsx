'use client';

import { useOrderStore } from '@/store/useOrderStore';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'next/navigation';
import { StatusBadge } from '@/components/ui/Badge';

export default function ArchetypeDashboard() {
    const { setRoleForPrototype, user } = useAuthStore();
    const router = useRouter();

    const { orders, addOrder, updateOrderStatus } = useOrderStore();
    const [newOrder, setNewOrder] = useState({ boxType: '', quantity: 100, assignedTo: '다원테트라' as '다원테트라' | '외주공장' | null });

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
        });
        setNewOrder({ boxType: '', quantity: 100, assignedTo: '다원테트라' });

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

            {/* 1. 신규 발주 등록 폼 */}
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
                    <h2 className="font-bold text-blue-900 flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        새로운 박스 발주 등록
                    </h2>
                </div>
                <form onSubmit={handleAddSubmit} className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        <div className="md:col-span-5">
                            <label className="block text-sm font-bold text-gray-700 mb-2">📦 박스 종류 및 규격</label>
                            <input
                                type="text"
                                required
                                value={newOrder.boxType}
                                onChange={e => setNewOrder({ ...newOrder, boxType: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                                placeholder="예: A형 골판지 상자 (500x400x300)"
                            />
                        </div>

                        <div className="md:col-span-3">
                            <label className="block text-sm font-bold text-gray-700 mb-2">🔢 발주 수량 (개)</label>
                            <input
                                type="number"
                                min="1"
                                required
                                value={newOrder.quantity}
                                onChange={e => setNewOrder({ ...newOrder, quantity: parseInt(e.target.value) || 0 })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                            />
                        </div>

                        <div className="md:col-span-4">
                            <label className="block text-sm font-bold text-gray-700 mb-2">🏭 담당 공장 할당</label>
                            <select
                                value={newOrder.assignedTo || ''}
                                onChange={e => setNewOrder({ ...newOrder, assignedTo: (e.target.value || null) as any })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm bg-white"
                            >
                                <option value="다원테트라">다원테트라 (내부 파트너)</option>
                                <option value="외주공장">외주공장 (외부 협력사)</option>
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
                                <th className="px-6 py-4 font-bold">진행 상태</th>
                                <th className="px-6 py-4 font-bold text-right">긴급 작업</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-blue-50/30 transition-colors group">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{order.id}</td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-700">{order.boxType}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">
                                        {order.quantity.toLocaleString()} <span className="text-gray-400 font-normal text-xs ml-0.5">개</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`text-sm font-bold px-2 py-1 rounded-md ${order.assignedTo === '다원테트라' ? 'bg-emerald-50 text-emerald-700' :
                                            order.assignedTo === '외주공장' ? 'bg-indigo-50 text-indigo-700' :
                                                'text-gray-400 bg-gray-50'
                                            }`}>
                                            {order.assignedTo || '미할당'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <StatusBadge status={order.status} />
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
