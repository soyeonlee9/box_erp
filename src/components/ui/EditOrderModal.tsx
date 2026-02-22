import React, { useState, useEffect } from 'react';
import { BoxOrder } from '@/types/BoxOrder';
import { useOrderStore } from '@/store/useOrderStore';
import { X, Save, Edit3 } from 'lucide-react';

interface EditOrderModalProps {
    order: BoxOrder | null;
    isOpen: boolean;
    onClose: () => void;
}

export function EditOrderModal({ order, isOpen, onClose }: EditOrderModalProps) {
    const { updateOrder } = useOrderStore();
    const [formData, setFormData] = useState<Partial<BoxOrder>>({});

    useEffect(() => {
        if (order) {
            setFormData({
                brand: order.brand || '',
                boxType: order.boxType || '',
                quantity: order.quantity || 0,
                unit: order.unit || '개',
                dueDate: order.dueDate || '',
                paperType: order.paperType || '',
                coating: order.coating || '',
                deliveryMethod: order.deliveryMethod || '',
                trackingNumber: order.trackingNumber || '',
                isSample: order.isSample || false,
            });
        }
    }, [order]);

    if (!isOpen || !order) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target as HTMLInputElement;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: name === 'quantity' ? parseInt(value) || 0 : value }));
        }
    };

    const handleSave = () => {
        updateOrder(order.id, formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center">
                            <Edit3 className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">발주 정보 수정</h2>
                            <p className="text-sm text-gray-500 font-medium tracking-tight">
                                {order.id} | {order.status}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 overflow-y-auto space-y-5">

                    <div className="flex items-center gap-2 mb-4">
                        <input
                            type="checkbox"
                            id="isSample"
                            name="isSample"
                            checked={formData.isSample || false}
                            onChange={handleChange}
                            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-600"
                        />
                        <label htmlFor="isSample" className="text-sm font-bold text-amber-600">
                            샘플 발주로 지정
                        </label>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">대상 거래처(브랜드명)</label>
                            <input
                                type="text"
                                name="brand"
                                value={formData.brand || ''}
                                onChange={handleChange}
                                placeholder="예: 고소한 호두과자"
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                            />
                        </div>

                        <div className="col-span-2">
                            <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">박스 종류 (필수)</label>
                            <input
                                type="text"
                                name="boxType"
                                value={formData.boxType || ''}
                                onChange={handleChange}
                                placeholder="예: A형 골판지 상자 (500x400x300)"
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">수량 (필수)</label>
                            <input
                                type="number"
                                name="quantity"
                                value={formData.quantity || 0}
                                onChange={handleChange}
                                min="1"
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">단위</label>
                            <input
                                type="text"
                                name="unit"
                                value={formData.unit || ''}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                            />
                        </div>

                        <div className="col-span-2">
                            <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">납기일</label>
                            <input
                                type="date"
                                name="dueDate"
                                value={formData.dueDate || ''}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">종이 재질</label>
                            <input
                                type="text"
                                name="paperType"
                                value={formData.paperType || ''}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">코팅 및 가공</label>
                            <input
                                type="text"
                                name="coating"
                                value={formData.coating || ''}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
                            />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
                    <button
                        onClick={onClose}
                        className="px-5 py-2.5 text-sm font-bold text-gray-600 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                        취소
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-2"
                    >
                        <Save className="w-4 h-4" />
                        수정 내용 저장
                    </button>
                </div>

            </div>
        </div>
    );
}
