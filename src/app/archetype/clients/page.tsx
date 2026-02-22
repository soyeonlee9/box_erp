'use client';

import { useState } from 'react';
import { useClientStore } from '@/store/useClientStore';
import { ClientData } from '@/types/Client';
import { Building2, Search, Plus, Filter, Users, FileText, Phone, Mail, MapPin, ChevronRight, Edit2, Trash2, Box } from 'lucide-react';
import Link from 'next/link';

export default function ArchetypeClientManagement() {
    const { clients, addClient, updateClient, deleteClient } = useClientStore();

    // UI States
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClient, setSelectedClient] = useState<ClientData | null>(null);

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<ClientData | null>(null);
    const [formData, setFormData] = useState<Partial<ClientData>>({
        name: '',
        contactPerson: '',
        contactNumber: '',
        email: '',
        address: '',
        logoFileUrl: '',
        preferredPaper: '',
        preferredCoating: '',
        notes: ''
    });

    const openModal = (client?: ClientData) => {
        if (client) {
            setEditingClient(client);
            setFormData(client);
        } else {
            setEditingClient(null);
            setFormData({
                name: '',
                contactPerson: '',
                contactNumber: '',
                email: '',
                address: '',
                logoFileUrl: '',
                preferredPaper: '',
                preferredCoating: '',
                notes: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (!formData.name?.trim() || !formData.contactPerson?.trim()) {
            alert('상호명과 담당자명은 필수 입력입니다.');
            return;
        }

        if (editingClient) {
            updateClient(editingClient.id, formData);
            if (selectedClient?.id === editingClient.id) {
                // Update selected client view if it's currently open
                setSelectedClient({ ...editingClient, ...formData } as ClientData);
            }
        } else {
            addClient(formData as Omit<ClientData, 'id' | 'registeredAt' | 'orderHistory'>);
        }
        setIsModalOpen(false);
    };


    // Filtered Clients for Display
    const displayedClients = clients.filter(client =>
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500 flex flex-col md:flex-row gap-6">

            {/* Left Column: Client List */}
            <div className="w-full md:w-1/3 flex flex-col gap-4">
                <div className="flex items-end justify-between border-b pb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                            <Users className="w-6 h-6 text-indigo-600" />
                            거래처 관리
                        </h1>
                        <p className="text-xs text-gray-500 mt-1">패션 브랜드 고객사 목록</p>
                    </div>
                </div>

                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="거래처명, 담당자 검색..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium shadow-sm"
                    />
                </div>

                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex-1 min-h-[500px]">
                    <div className="p-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-500">총 {displayedClients.length}개 브랜드</span>
                        <button
                            onClick={() => openModal()}
                            className="flex items-center gap-1 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2 py-1.5 rounded-lg transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5" /> 신규 등록
                        </button>
                    </div>

                    <div className="divide-y divide-gray-100 overflow-y-auto max-h-[600px] custom-scrollbar">
                        {displayedClients.length > 0 ? (
                            displayedClients.map((client) => (
                                <button
                                    key={client.id}
                                    onClick={() => setSelectedClient(client)}
                                    className={`w-full text-left p-4 hover:bg-indigo-50/50 transition-colors flex justify-between items-center group
                                        ${selectedClient?.id === client.id ? 'bg-indigo-50/80 border-l-4 border-indigo-600 pl-3' : 'border-l-4 border-transparent pl-4'}
                                    `}
                                >
                                    <div className="flex flex-col gap-1 overflow-hidden pr-2">
                                        <div className="flex items-center gap-2">
                                            <span className="font-extrabold text-gray-900 truncate">{client.name}</span>
                                            {client.orderHistory.length > 0 && (
                                                <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-1.5 py-0.5 rounded-sm flex-shrink-0">
                                                    VIP
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-gray-500 flex items-center gap-1.5">
                                            <span className="font-medium text-gray-700">{client.contactPerson}</span>
                                            <span className="text-gray-300">|</span>
                                            <span className="truncate">{client.contactNumber}</span>
                                        </div>
                                    </div>
                                    <ChevronRight className={`w-4 h-4 text-gray-300 group-hover:text-indigo-500 transition-colors flex-shrink-0
                                        ${selectedClient?.id === client.id ? 'text-indigo-600' : ''}
                                    `} />
                                </button>
                            ))
                        ) : (
                            <div className="p-10 text-center text-gray-400 flex flex-col items-center">
                                <Filter className="w-8 h-8 mb-2 opacity-50" />
                                <p className="text-sm font-medium">검색된 거래처가 없습니다.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Column: Client Details */}
            <div className="w-full md:w-2/3">
                {selectedClient ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden sticky top-6 animate-in fade-in slide-in-from-right-4">
                        {/* Detail Header */}
                        <div className="p-6 border-b border-gray-100 bg-gradient-to-br from-indigo-50/50 to-white flex justify-between items-start">
                            <div>
                                <span className="text-[10px] font-bold text-indigo-600 bg-white border border-indigo-100 px-2 py-0.5 rounded-full mb-2 inline-block shadow-sm">
                                    {selectedClient.id}
                                </span>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">{selectedClient.name}</h2>
                                <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                                    <span className="w-2 h-2 rounded-full bg-green-500 mr-1"></span>
                                    등록일: {selectedClient.registeredAt}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => openModal(selectedClient)}
                                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors shadow-sm bg-white border border-gray-100"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shadow-sm bg-white border border-gray-100"
                                    onClick={() => {
                                        if (confirm('정말 삭제하시겠습니까? 관련 이력이 모두 삭제될 수 있습니다.')) {
                                            deleteClient(selectedClient.id);
                                            setSelectedClient(null);
                                        }
                                    }}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="p-6 space-y-8 h-[calc(100vh-220px)] overflow-y-auto custom-scrollbar">

                            {/* Contact Info Section */}
                            <section>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b pb-2">연락처 및 기본 정보</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-xl">
                                        <div className="bg-white p-2 rounded-lg shadow-sm">
                                            <Users className="w-4 h-4 text-indigo-600" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-gray-500 font-bold mb-0.5">담당자</p>
                                            <p className="text-sm font-bold text-gray-900">{selectedClient.contactPerson}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-xl">
                                        <div className="bg-white p-2 rounded-lg shadow-sm">
                                            <Phone className="w-4 h-4 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-gray-500 font-bold mb-0.5">연락처</p>
                                            <p className="text-sm font-bold text-gray-900">{selectedClient.contactNumber}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-xl border border-transparent hover:border-indigo-100 transition-colors cursor-pointer group">
                                        <div className="bg-white p-2 rounded-lg shadow-sm">
                                            <Mail className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-gray-500 font-bold mb-0.5">이메일</p>
                                            <p className="text-sm font-medium text-gray-900">{selectedClient.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-xl md:col-span-2">
                                        <div className="bg-white p-2 rounded-lg shadow-sm">
                                            <MapPin className="w-4 h-4 text-red-500" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-gray-500 font-bold mb-0.5">배송지 / 본사 주소</p>
                                            <p className="text-sm font-medium text-gray-900">{selectedClient.address || '등록된 주소 없음'}</p>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Brand Preferences Section */}
                            <section>
                                <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-4 border-b border-indigo-100 pb-2">브랜드 생산 가이드라인</h3>
                                <div className="space-y-4">
                                    <div className="bg-white border border-indigo-100 rounded-xl p-4 shadow-sm flex items-start gap-4">
                                        <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 flex-shrink-0">
                                            <FileText className="w-5 h-5 text-indigo-600" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-xs font-bold text-indigo-900 mb-1">로고 가이드라인 (AI/PDF)</p>
                                            {selectedClient.logoFileUrl ? (
                                                <div className="flex items-center justify-between bg-indigo-50/50 py-1.5 px-3 rounded-lg border border-indigo-50">
                                                    <span className="text-sm font-medium text-indigo-700 font-mono truncate max-w-[200px]">{selectedClient.logoFileUrl}</span>
                                                    <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-white px-2 py-1 rounded shadow-sm">다운로드</button>
                                                </div>
                                            ) : (
                                                <p className="text-sm text-gray-500">등록된 파일이 없습니다.</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="border border-gray-100 bg-gray-50/50 rounded-xl p-4">
                                            <p className="text-[10px] text-gray-500 font-bold mb-1.5 flex items-center gap-1.5 uppercase">
                                                <Box className="w-3.5 h-3.5" /> 선호 종이 사양
                                            </p>
                                            <p className="text-sm font-bold text-gray-900 leading-snug">{selectedClient.preferredPaper || '데이터 없음'}</p>
                                        </div>
                                        <div className="border border-gray-100 bg-gray-50/50 rounded-xl p-4">
                                            <p className="text-[10px] text-gray-500 font-bold mb-1.5 flex items-center gap-1.5 uppercase">
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                                                코팅/가공 취향
                                            </p>
                                            <p className="text-sm font-bold text-gray-900 leading-snug">{selectedClient.preferredCoating || '데이터 없음'}</p>
                                        </div>
                                    </div>

                                    {selectedClient.notes && (
                                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                                            <div className="font-bold text-amber-700 text-sm flex-shrink-0 pt-0.5">📌 메모</div>
                                            <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{selectedClient.notes}</p>
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Order History Section */}
                            <section>
                                <div className="flex justify-between items-center mb-4 border-b pb-2">
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">과거 발주 및 단가 이력</h3>
                                    <Link href={`/archetype/orders?client=${selectedClient.name}`} className="text-[11px] font-bold text-indigo-500 hover:text-indigo-700 flex items-center">
                                        전체 발주 리스트 보기 <ChevronRight className="w-3 h-3 ml-0.5" />
                                    </Link>
                                </div>

                                {selectedClient.orderHistory.length > 0 ? (
                                    <div className="space-y-3">
                                        {selectedClient.orderHistory.map((history, idx) => (
                                            <div key={idx} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-indigo-200 transition-colors group">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-xs font-bold text-gray-500">{history.date}</span>
                                                        <span className="bg-gray-100 text-gray-600 text-[10px] font-mono px-1.5 py-0.5 rounded">{history.orderId}</span>
                                                    </div>
                                                    <p className="text-sm font-bold text-gray-900">{history.boxType}</p>
                                                </div>
                                                <div className="flex items-center gap-6 justify-between md:justify-end text-right border-t md:border-t-0 pt-3 md:pt-0">
                                                    <div>
                                                        <p className="text-[10px] text-gray-400 font-bold mb-0.5">발주 수량</p>
                                                        <p className="text-sm font-extrabold text-gray-700">{history.quantity.toLocaleString()} <span className="text-xs font-medium text-gray-500">{history.unit}</span></p>
                                                    </div>
                                                    <div className="w-px h-8 bg-gray-200 hidden md:block"></div>
                                                    <div>
                                                        <p className="text-[10px] text-indigo-400 font-bold mb-0.5 group-hover:text-indigo-600 transition-colors">공급 단가</p>
                                                        <p className="text-base font-black text-indigo-700">₩{history.unitPrice.toLocaleString()}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="bg-gray-50 border border-gray-200 border-dashed rounded-xl p-8 text-center">
                                        <p className="text-sm text-gray-500 font-medium">아직 접수/처리된 발주 이력이 없습니다.</p>
                                    </div>
                                )}
                            </section>

                        </div>
                    </div>
                ) : (
                    <div className="h-full min-h-[500px] flex items-center justify-center bg-gray-50 border border-gray-200 border-dashed rounded-2xl">
                        <div className="text-center text-gray-400">
                            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                            <p className="text-base font-bold text-gray-900">거래처 상세 정보</p>
                            <p className="text-sm mt-1">왼쪽 목록에서 상호명을 선택해주세요.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Add/Edit Client Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center min-h-screen">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
                    <div className="relative bg-white w-full max-w-2xl mx-4 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                        <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex justify-between items-center sticky top-0 shrink-0">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                {editingClient ? <Edit2 className="w-5 h-5 text-indigo-600" /> : <Plus className="w-5 h-5 text-indigo-600" />}
                                {editingClient ? '거래처 정보 수정' : '신규 거래처 등록'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-1">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-6 overflow-y-auto">
                            {/* Section 1: Basic Info */}
                            <div>
                                <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-3">1. 기본 및 연락처 정보</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">상호명 / 브랜드명 <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="예: 마르디 메크르디"
                                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">담당자명 <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            value={formData.contactPerson}
                                            onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
                                            placeholder="예: 홍길동 팀장"
                                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">연락처</label>
                                        <input
                                            type="text"
                                            value={formData.contactNumber}
                                            onChange={e => setFormData({ ...formData, contactNumber: e.target.value })}
                                            placeholder="예: 010-0000-0000"
                                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">이메일</label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="example@brand.com"
                                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">배송지 / 본사 주소</label>
                                        <input
                                            type="text"
                                            value={formData.address}
                                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            placeholder="정확한 주소를 입력해주세요"
                                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section 2: Preferences */}
                            <div>
                                <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-3 pt-4 border-t border-gray-100">2. 브랜드 관리 및 생산 가이드라인</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">로고 가이드라인 파일 링크/이름</label>
                                        <input
                                            type="text"
                                            value={formData.logoFileUrl}
                                            onChange={e => setFormData({ ...formData, logoFileUrl: e.target.value })}
                                            placeholder="예: brand_logo_v2.ai"
                                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">선호 종이 사양</label>
                                        <input
                                            type="text"
                                            value={formData.preferredPaper}
                                            onChange={e => setFormData({ ...formData, preferredPaper: e.target.value })}
                                            placeholder="예: KLB 175g, SC마닐라 240g 등"
                                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">선호 코팅/가공 사양</label>
                                        <input
                                            type="text"
                                            value={formData.preferredCoating}
                                            onChange={e => setFormData({ ...formData, preferredCoating: e.target.value })}
                                            placeholder="예: 무광 라미네이팅, 금박 등"
                                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">주요 특이사항 / 메모</label>
                                        <textarea
                                            value={formData.notes}
                                            onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                            placeholder="발주 시 주의할 점, 단가 협의 내용 등 브랜드에 대한 특별한 메모를 남겨주세요."
                                            rows={4}
                                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm font-medium resize-none"
                                        />
                                    </div>
                                </div>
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
                                {editingClient ? '수정 내용 저장' : '거래처 등록하기'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
