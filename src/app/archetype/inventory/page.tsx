'use client';

import { useState } from 'react';
import { useInventoryStore } from '@/store/useInventoryStore';
import { InventoryCategory, InventoryItem } from '@/types/Inventory';
import { Package, Search, Plus, Filter, AlertTriangle, Layers, Box, Edit2, Trash2 } from 'lucide-react';
import { StatusBadge } from '@/components/ui/Badge';

export default function ArchetypeInventoryManagement() {
    const { items, addItem, updateItem, deleteItem, getItemsByCategory, getLowStockItems } = useInventoryStore();

    // UI States
    const [activeTab, setActiveTab] = useState<InventoryCategory>('원부자재');
    const [searchTerm, setSearchTerm] = useState('');

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
    const [formData, setFormData] = useState<Partial<InventoryItem>>({
        category: '원부자재',
        name: '',
        spec: '',
        currentStock: 0,
        safetyStock: 0,
        unit: '장',
        location: '',
        clientName: '',
        notes: ''
    });

    const openModal = (item?: InventoryItem) => {
        if (item) {
            setEditingItem(item);
            setFormData(item);
        } else {
            setEditingItem(null);
            setFormData({
                category: activeTab,
                name: '',
                spec: '',
                currentStock: 0,
                safetyStock: 0,
                unit: activeTab === '원부자재' ? '장' : '개',
                location: '',
                clientName: '',
                notes: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (!formData.name?.trim()) {
            alert('품목명을 입력해주세요.');
            return;
        }

        if (editingItem) {
            updateItem(editingItem.id, formData);
        } else {
            addItem(formData as Omit<InventoryItem, 'id' | 'lastUpdated'>);
        }
        setIsModalOpen(false);
    };


    // Derived Data
    const currentItems = getItemsByCategory(activeTab);
    const lowStockItems = getLowStockItems();

    // Filtered Items for Display
    const displayedItems = currentItems.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.clientName && item.clientName.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            {/* Header section with low stock alert */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b pb-5">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                        <Layers className="w-6 h-6 text-indigo-600" />
                        재고 통합 관리
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">다원테트라와 공유되는 원부자재 및 완제품 재고 현황을 파악하고 관리합니다.</p>
                </div>

                {lowStockItems.length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-3 shadow-sm max-w-sm">
                        <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                            <h4 className="text-sm font-bold text-red-800">재고 부족 경고 ({lowStockItems.length}건)</h4>
                            <p className="text-xs text-red-600 mt-0.5 leading-tight">
                                {lowStockItems.slice(0, 2).map(item => item.name).join(', ')}
                                {lowStockItems.length > 2 ? ` 외 ${lowStockItems.length - 2}건` : ''}의 재고가 안전 수치 이하입니다.
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Tab Navigation & Controls */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 space-y-4">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                    {/* Tabs */}
                    <div className="flex items-center p-1 bg-gray-100 rounded-xl w-max">
                        <button
                            onClick={() => setActiveTab('원부자재')}
                            className={`px-5 py-2.5 outline-none rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === '원부자재'
                                ? 'bg-white text-indigo-700 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                                }`}
                        >
                            <Box className="w-4 h-4" /> 원부자재 재고
                        </button>
                        <button
                            onClick={() => setActiveTab('완제품')}
                            className={`px-5 py-2.5 outline-none rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === '완제품'
                                ? 'bg-white text-indigo-700 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                                }`}
                        >
                            <Package className="w-4 h-4" /> 완제품 재고
                        </button>
                    </div>

                    {/* Controls (Search & Add) */}
                    <div className="flex gap-2 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="품목명, 코드 검색..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                            />
                        </div>
                        <button
                            onClick={() => openModal()}
                            className="flex-shrink-0 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gray-900 hover:bg-black text-white font-bold rounded-xl shadow-sm transition-colors text-sm"
                        >
                            <Plus className="w-4 h-4" />
                            새 품목 등록
                        </button>
                    </div>
                </div>
            </div>

            {/* Inventory Table List */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                <th className="px-6 py-4">품목 코드/명</th>
                                <th className="px-6 py-4">상세 사양</th>
                                <th className="px-6 py-4">현재 재고 / 안전 재고</th>
                                <th className="px-6 py-4">보관 위치</th>
                                <th className="px-6 py-4">최근 기록</th>
                                <th className="px-6 py-4 text-right">관리</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {displayedItems.length > 0 ? (
                                displayedItems.map((item) => {
                                    const isLowStock = item.currentStock <= item.safetyStock;

                                    return (
                                        <tr key={item.id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded w-max mb-1">
                                                        {item.id}
                                                    </span>
                                                    <span className="font-bold text-gray-900 text-sm flex items-center gap-2">
                                                        {item.name}
                                                        {isLowStock && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" title="재고 부족"></span>}
                                                    </span>
                                                    {item.clientName && (
                                                        <span className="text-xs text-gray-400 mt-0.5">고객사: {item.clientName}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm font-medium text-gray-700 bg-gray-100 px-2 py-1 rounded">
                                                    {item.spec || '규격 없음'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`text-lg font-black ${isLowStock ? 'text-red-600' : 'text-blue-700'}`}>
                                                            {item.currentStock.toLocaleString()}
                                                        </span>
                                                        <span className="text-xs font-medium text-gray-500">{item.unit}</span>
                                                    </div>
                                                    <div className="text-[11px] text-gray-400 font-medium">
                                                        안전재고: {item.safetyStock.toLocaleString()} {item.unit}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-600 font-medium">
                                                    {item.location || '위치 미지정'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-gray-500 font-medium">{new Date(item.lastUpdated).toLocaleDateString()}</span>
                                                    {item.notes && <span className="text-[11px] text-gray-400 truncate max-w-[120px]" title={item.notes}>{item.notes}</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => openModal(item)}
                                                        className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteItem(item.id)}
                                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-16 text-center">
                                        <div className="flex flex-col items-center justify-center text-gray-500">
                                            <Filter className="w-10 h-10 text-gray-300 mb-3" />
                                            <p className="text-base font-bold text-gray-900">검색된 품목이 없습니다.</p>
                                            <p className="text-sm mt-1">검색어를 지우거나 새로운 {activeTab}를 등록해 보세요.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center min-h-screen">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
                    <div className="relative bg-white w-full max-w-lg mx-4 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                        <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex justify-between items-center sticky top-0 shrink-0">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                {editingItem ? <Edit2 className="w-5 h-5 text-indigo-600" /> : <Plus className="w-5 h-5 text-indigo-600" />}
                                {editingItem ? '재고 품목 수정' : '새 재고 품목 등록'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-1">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-4 overflow-y-auto">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">카테고리</label>
                                    <select
                                        value={formData.category}
                                        onChange={e => setFormData({ ...formData, category: e.target.value as InventoryCategory })}
                                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                        disabled={!!editingItem} // 카테고리는 수정 불가 권장
                                    >
                                        <option value="원부자재">원부자재 (종이, 부자재 등)</option>
                                        <option value="완제품">완제품 (납품 대기 재고 등)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">수량 단위</label>
                                    <input
                                        type="text"
                                        value={formData.unit}
                                        onChange={e => setFormData({ ...formData, unit: e.target.value })}
                                        placeholder="장, 롤, kg, 개..."
                                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">품목명 (필수)</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="SC마닐라 240g, 무지 박스 등"
                                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">상세 규격</label>
                                    <input
                                        type="text"
                                        value={formData.spec || ''}
                                        onChange={e => setFormData({ ...formData, spec: e.target.value })}
                                        placeholder="1000x800 등"
                                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                    />
                                </div>
                                {formData.category === '완제품' && (
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">고객사(브랜드)명</label>
                                        <input
                                            type="text"
                                            value={formData.clientName || ''}
                                            onChange={e => setFormData({ ...formData, clientName: e.target.value })}
                                            placeholder="고객사 이름"
                                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                                <div>
                                    <label className="block text-xs font-bold text-indigo-800 mb-1.5 uppercase tracking-wider">현재 재고</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.currentStock}
                                        onChange={e => setFormData({ ...formData, currentStock: Number(e.target.value) })}
                                        className="w-full px-3 py-2.5 bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-bold text-indigo-900"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-red-800 mb-1.5 uppercase tracking-wider">안전 재고 (경고 기준)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.safetyStock}
                                        onChange={e => setFormData({ ...formData, safetyStock: Number(e.target.value) })}
                                        className="w-full px-3 py-2.5 bg-white border border-red-200 rounded-xl focus:ring-2 focus:ring-red-500 transition-all text-sm font-bold text-red-900"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">보관 위치</label>
                                <input
                                    type="text"
                                    value={formData.location || ''}
                                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                                    placeholder="A창고 1열 2단"
                                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">비고란</label>
                                <textarea
                                    value={formData.notes || ''}
                                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                    placeholder="기타 기재사항"
                                    rows={2}
                                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium resize-none"
                                />
                            </div>
                        </div>

                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex gap-3 justify-end shrink-0">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-colors text-sm"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-colors text-sm"
                            >
                                {editingItem ? '수정 내용 저장' : '품목 등록하기'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
