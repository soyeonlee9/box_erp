'use client';

import { useState } from 'react';
import { useSettlements } from '@/hooks/useSettlements';
import { SettlementType, SettlementStatus, SettlementItem, SettlementSummaryStats } from '@/types/Settlement';
import { Banknote, TrendingUp, TrendingDown, Wallet, ArrowRightLeft, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts';

export default function ArchetypeSettlementManagement() {
    const { items, monthlyStats, overallStats, markAsCompleted, markAsPartial } = useSettlements();
    const [activeTab, setActiveTab] = useState<'ALL' | SettlementType>('ALL');

    const filteredItems = items.filter((item: SettlementItem) => activeTab === 'ALL' || item.type === activeTab);

    // Format Currency
    const formatCurrency = (amount: number) => new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(amount);

    // Status Badge Component
    const StatusBadge = ({ status, paidAmount, totalAmount }: { status: SettlementStatus, paidAmount: number, totalAmount: number }) => {
        switch (status) {
            case 'COMPLETED':
                return <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-xs font-bold px-2 py-1 rounded-md border border-green-200"><CheckCircle2 className="w-3.5 h-3.5" /> 정산 완료</span>;
            case 'PARTIAL':
                return (
                    <div className="flex flex-col gap-1 items-end">
                        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-xs font-bold px-2 py-1 rounded-md border border-amber-200"><AlertCircle className="w-3.5 h-3.5" /> 부분 완료</span>
                        <span className="text-[10px] text-gray-500 font-medium">잔여: {formatCurrency(totalAmount - paidAmount)}</span>
                    </div>
                );
            case 'PENDING':
                return <span className="inline-flex items-center gap-1 bg-gray-50 text-gray-600 text-xs font-bold px-2 py-1 rounded-md border border-gray-200"><Clock className="w-3.5 h-3.5" /> 정산 대기</span>;
        }
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b pb-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                        <Banknote className="w-6 h-6 text-emerald-600" />
                        정산 관리
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">월별 매출/매입 통계 및 발주 건별 정산 처리</p>
                </div>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex items-center gap-4 hover:border-emerald-200 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 mb-1 lg:truncate">누적 총 매출 (받을 돈)</p>
                        <p className="text-lg lg:text-xl font-black text-gray-900 truncate" title={formatCurrency(overallStats.totalIncome)}>
                            {formatCurrency(overallStats.totalIncome)}
                        </p>
                    </div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex items-center gap-4 hover:border-red-200 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                        <TrendingDown className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 mb-1 lg:truncate">누적 총 매입 (줄 돈)</p>
                        <p className="text-lg lg:text-xl font-black text-gray-900 truncate" title={formatCurrency(overallStats.totalExpense)}>
                            {formatCurrency(overallStats.totalExpense)}
                        </p>
                    </div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex items-center gap-4 bg-gradient-to-br from-indigo-50/50 to-white hover:border-indigo-200 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                        <Wallet className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-indigo-500 mb-1 lg:truncate">누적 순이익</p>
                        <p className="text-lg lg:text-xl font-black text-indigo-700 truncate" title={formatCurrency(overallStats.netProfit)}>
                            {formatCurrency(overallStats.netProfit)}
                        </p>
                    </div>
                </div>
                <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200 shadow-sm flex items-center gap-4 border-dashed">
                    <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                        <AlertCircle className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-amber-600 mb-1 lg:truncate">미수금 총액</p>
                        <p className="text-lg lg:text-xl font-black text-amber-700 truncate" title={formatCurrency(overallStats.pendingIncome)}>
                            {formatCurrency(overallStats.pendingIncome)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main List Column */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

                        {/* Tabs */}
                        <div className="flex border-b border-gray-100 bg-gray-50/50">
                            {[
                                { id: 'ALL', label: '전체 내역' },
                                { id: 'INCOME', label: '매출 (입금)' },
                                { id: 'EXPENSE', label: '매입 (출금)' },
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex-1 py-3.5 text-sm font-bold transition-colors border-b-2
                                        ${activeTab === tab.id
                                            ? 'border-indigo-600 text-indigo-600 bg-white'
                                            : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                                        }
                                    `}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* List */}
                        <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto custom-scrollbar">
                            {filteredItems.map((item: SettlementItem) => (
                                <div key={item.id} className="p-4 bg-white hover:bg-gray-50/50 transition-colors flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                                    <div className="flex items-start gap-3">
                                        <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${item.type === 'INCOME' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                                            <ArrowRightLeft className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${item.type === 'INCOME' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                                                    {item.type === 'INCOME' ? '매출(+) ' : '매입(-)'}
                                                </span>
                                                <span className="text-xs text-gray-500 font-mono">{item.orderId}</span>
                                            </div>
                                            <p className="font-bold text-gray-900 text-sm mb-1">{item.partnerName}</p>
                                            <p className="text-xs text-gray-500 flex items-center gap-1.5">
                                                기한: <span className="font-medium text-gray-700">{item.dueDate}</span>
                                                {item.completedDate && (
                                                    <>
                                                        <span className="text-gray-300">|</span>
                                                        완료: <span className="font-medium text-green-600">{item.completedDate}</span>
                                                    </>
                                                )}
                                            </p>
                                            {item.note && <p className="text-[11px] text-gray-500 mt-1.5 bg-gray-50 p-1.5 rounded">{item.note}</p>}
                                        </div>
                                    </div>

                                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto mt-2 sm:mt-0 gap-4 sm:gap-2 border-t sm:border-t-0 pt-3 sm:pt-0">
                                        <div className="text-right flex-1 sm:flex-none">
                                            <p className={`text-base font-black ${item.type === 'INCOME' ? 'text-emerald-600' : 'text-red-600'}`}>
                                                {formatCurrency(item.amount)}
                                            </p>
                                            <p className="text-[10px] text-gray-400 font-bold">총 금액</p>
                                        </div>

                                        <div className="flex flex-col items-end gap-2 shrink-0">
                                            <StatusBadge status={item.status} paidAmount={item.paidAmount} totalAmount={item.amount} />

                                            {item.status !== 'COMPLETED' && (
                                                <div className="flex gap-1">
                                                    <button
                                                        onClick={() => markAsPartial(item.id, item.amount * 0.5)}
                                                        className="text-[10px] font-bold px-2 py-1 bg-white border border-gray-200 text-gray-600 rounded hover:bg-gray-50 transition-colors shadow-sm"
                                                    >
                                                        부분 입금(50%)
                                                    </button>
                                                    <button
                                                        onClick={() => markAsCompleted(item.id, item.amount)}
                                                        className="text-[10px] font-bold px-2 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors shadow-sm"
                                                    >
                                                        완료 처리
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Mini Chart */}
                <div className="lg:col-span-1 border border-gray-200 bg-white rounded-2xl shadow-sm p-5 h-fit sticky top-6">
                    <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-indigo-600" />
                        월별 매출/매입 추이
                    </h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} tickFormatter={(value: number) => `₩${(value / 10000).toLocaleString()}만`} />
                                <RechartsTooltip
                                    cursor={{ fill: '#f9fafb' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value: any) => formatCurrency(Number(value))}
                                />
                                <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                                <Bar dataKey="totalIncome" name="매출액" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                <Bar dataKey="totalExpense" name="매입액" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-6 pt-5 border-t border-gray-100">
                        <h3 className="text-sm font-bold text-gray-900 mb-3">월 수익성 분석 (Net Profit)</h3>
                        <div className="space-y-3">
                            {monthlyStats.map((stat: SettlementSummaryStats) => (
                                <div key={stat.month} className="flex justify-between items-center text-sm">
                                    <span className="text-gray-500 font-medium">{stat.month}</span>
                                    <span className={`font-black ${stat.netProfit >= 0 ? 'text-indigo-600' : 'text-red-500'}`}>
                                        {stat.netProfit >= 0 ? '+' : ''}{formatCurrency(stat.netProfit)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
