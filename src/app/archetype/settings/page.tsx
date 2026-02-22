'use client';

import { useState } from 'react';
import { useFactoryStore } from '@/store/useFactoryStore';
import { useSpecMasterStore } from '@/store/useSpecMasterStore';
import { useAccountStore } from '@/store/useAccountStore';
import { useCommonCodeStore } from '@/store/useCommonCodeStore';
import { Settings, Plus, Factory, Phone, MapPin, Building2, Trash2, Edit2, CheckCircle, X, Box, BookOpen, Search, Filter, Users, Shield, UserCog, Tags, Activity, UserPlus, FileCheck } from 'lucide-react';
import { PartnerFactory } from '@/types/Factory';
import { SpecCategory, SpecItem } from '@/types/Specification';
import { UserAccount, SystemRole, PermissionLevel } from '@/types/Account';
import { CommonCode, CommonCodeGroup } from '@/types/CommonCode';
import { usePendingUsersStore, Profile } from '@/store/usePendingUsersStore';
import { useEffect } from 'react';

export default function ArchetypeSettings() {
    // Factories
    const { factories, addFactory, updateFactory, deleteFactory } = useFactoryStore();

    // Master Specs
    const { specs, addSpec, updateSpec, toggleSpecActive, deleteSpec } = useSpecMasterStore();

    // Accounts
    const { accounts, addAccount, updateAccount, deleteAccount, toggleAccountActive } = useAccountStore();

    // Common Codes
    const { codes, addCode, updateCode, deleteCode, toggleCodeActive } = useCommonCodeStore();

    // Pending Users
    const { pendingUsers, fetchPendingUsers, approveUser, rejectUser, isLoading: isPendingLoading } = usePendingUsersStore();

    // Tab State
    const [activeTab, setActiveTab] = useState<'factories' | 'accounts' | 'approvals' | CommonCodeGroup | SpecCategory>('factories');

    // Fetch pending users on mount
    useEffect(() => {
        if (activeTab === 'approvals') {
            fetchPendingUsers()
        }
    }, [activeTab, fetchPendingUsers])

    // Factory UI State
    const [isFactoryModalOpen, setIsFactoryModalOpen] = useState(false);
    const [editingFactoryId, setEditingFactoryId] = useState<string | null>(null);
    const [factoryFormData, setFactoryFormData] = useState({
        name: '',
        contactName: '',
        contactPhone: '',
        address: ''
    });

    // Spec UI State
    const [isSpecModalOpen, setIsSpecModalOpen] = useState(false);
    const [editingSpecId, setEditingSpecId] = useState<string | null>(null);
    const [specFormData, setSpecFormData] = useState({
        name: '',
        description: '',
        isActive: true
    });

    // Account UI State
    const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
    const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
    const [accountFormData, setAccountFormData] = useState<{
        username: string;
        password?: string;
        name: string;
        role: SystemRole;
        permissionLevel: PermissionLevel;
        factoryId?: string;
        isActive: boolean;
    }>({
        username: '',
        password: '',
        name: '',
        role: 'ARCHETYPE',
        permissionLevel: 'viewer',
        factoryId: '',
        isActive: true
    });

    // Common Code UI State
    const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
    const [editingCodeId, setEditingCodeId] = useState<string | null>(null);
    const [codeFormData, setCodeFormData] = useState<{
        codeValue: string;
        displayName: string;
        description: string;
        orderIndex: number;
        isActive: boolean;
    }>({
        codeValue: '',
        displayName: '',
        description: '',
        orderIndex: 99,
        isActive: true
    });

    const openAddFactoryModal = () => {
        setFactoryFormData({ name: '', contactName: '', contactPhone: '', address: '' });
        setEditingFactoryId(null);
        setIsFactoryModalOpen(true);
    };

    const openEditFactoryModal = (factory: PartnerFactory) => {
        setFactoryFormData({
            name: factory.name,
            contactName: factory.contactName,
            contactPhone: factory.contactPhone,
            address: factory.address
        });
        setEditingFactoryId(factory.id);
        setIsFactoryModalOpen(true);
    };

    const handleCloseFactoryModal = () => {
        setIsFactoryModalOpen(false);
        setEditingFactoryId(null);
    };

    const handleFactorySubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!factoryFormData.name.trim() || !factoryFormData.contactName.trim() || !factoryFormData.contactPhone.trim()) {
            alert('필수 입력 항목(공장 이름, 담당자, 연락처)을 채워주세요.');
            return;
        }

        if (editingFactoryId) {
            updateFactory(editingFactoryId, factoryFormData);
        } else {
            addFactory(factoryFormData);
        }

        handleCloseFactoryModal();
    };

    const handleDeleteFactory = (id: string, name: string) => {
        if (confirm(`'${name}' 협력사를 삭제하시겠습니까? (이 작업은 되돌릴 수 없습니다)`)) {
            deleteFactory(id);
        }
    };

    const openAddSpecModal = () => {
        setSpecFormData({ name: '', description: '', isActive: true });
        setEditingSpecId(null);
        setIsSpecModalOpen(true);
    };

    const openEditSpecModal = (spec: SpecItem) => {
        setSpecFormData({
            name: spec.name,
            description: spec.description || '',
            isActive: spec.isActive
        });
        setEditingSpecId(spec.id);
        setIsSpecModalOpen(true);
    };

    const handleCloseSpecModal = () => {
        setIsSpecModalOpen(false);
        setEditingSpecId(null);
    };

    const handleSpecSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!specFormData.name.trim()) {
            alert('사양 이름을 입력해주세요.');
            return;
        }

        if (editingSpecId) {
            updateSpec(editingSpecId, specFormData);
        } else {
            if (activeTab === 'factories') return;
            addSpec({
                category: activeTab as SpecCategory,
                name: specFormData.name,
                description: specFormData.description,
                isActive: specFormData.isActive
            });
        }

        handleCloseSpecModal();
    };

    const handleDeleteSpec = (id: string, name: string) => {
        if (confirm(`사양 '${name}'을 삭제하시겠습니까?`)) {
            deleteSpec(id);
        }
    };

    // Account Handlers
    const openAddAccountModal = () => {
        setAccountFormData({
            username: '', password: '', name: '', role: 'ARCHETYPE', permissionLevel: 'viewer', factoryId: '', isActive: true
        });
        setEditingAccountId(null);
        setIsAccountModalOpen(true);
    };

    const openEditAccountModal = (account: UserAccount) => {
        setAccountFormData({
            username: account.username,
            name: account.name,
            role: account.role,
            permissionLevel: account.permissionLevel,
            factoryId: account.factoryId || '',
            isActive: account.isActive
        });
        setEditingAccountId(account.id);
        setIsAccountModalOpen(true);
    };

    const handleCloseAccountModal = () => {
        setIsAccountModalOpen(false);
        setEditingAccountId(null);
    };

    const handleAccountSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!accountFormData.username.trim() || !accountFormData.name.trim()) {
            alert('로그인 ID와 이름을 입력해주세요.');
            return;
        }

        if (editingAccountId) {
            updateAccount(editingAccountId, accountFormData);
        } else {
            addAccount(accountFormData);
        }

        handleCloseAccountModal();
    };

    const handleDeleteAccount = (id: string, name: string) => {
        if (confirm(`사용자 계정 '${name}'을 삭제하시겠습니까?`)) {
            deleteAccount(id);
        }
    };

    // Common Code Handlers
    const openAddCodeModal = () => {
        const currentGroupCodes = codes.filter(c => c.group === activeTab);
        const nextOrderIndex = currentGroupCodes.length > 0
            ? Math.max(...currentGroupCodes.map(c => c.orderIndex)) + 1
            : 1;

        setCodeFormData({
            codeValue: '', displayName: '', description: '', orderIndex: nextOrderIndex, isActive: true
        });
        setEditingCodeId(null);
        setIsCodeModalOpen(true);
    };

    const openEditCodeModal = (code: CommonCode) => {
        setCodeFormData({
            codeValue: code.codeValue,
            displayName: code.displayName,
            description: code.description || '',
            orderIndex: code.orderIndex,
            isActive: code.isActive
        });
        setEditingCodeId(code.id);
        setIsCodeModalOpen(true);
    };

    const handleCloseCodeModal = () => {
        setIsCodeModalOpen(false);
        setEditingCodeId(null);
    };

    const handleCodeSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!codeFormData.codeValue.trim() || !codeFormData.displayName.trim()) {
            alert('코드 값과 표시명을 입력해주세요.');
            return;
        }

        if (editingCodeId) {
            updateCode(editingCodeId, codeFormData);
        } else {
            addCode({
                group: activeTab as CommonCodeGroup,
                ...codeFormData
            });
        }

        handleCloseCodeModal();
    };

    const handleDeleteCode = (id: string, name: string) => {
        if (confirm(`공통 코드 '${name}'을 삭제하시겠습니까? (시스템 코드는 삭제 불가)`)) {
            deleteCode(id);
        }
    };

    // 현재 탭에 맞는 사양 데이터 필터링
    const currentSpecs = activeTab !== 'factories' && activeTab !== 'accounts' && activeTab !== 'approvals' && !['UNIT', 'ORDER_STATUS', 'SUB_STATUS'].includes(activeTab as string)
        ? specs.filter(s => s.category === activeTab) : [];

    const currentCodes = ['UNIT', 'ORDER_STATUS', 'SUB_STATUS'].includes(activeTab as string)
        ? codes.filter(c => c.group === activeTab).sort((a, b) => a.orderIndex - b.orderIndex) : [];

    const getTabTitle = (tab: 'factories' | 'accounts' | 'approvals' | CommonCodeGroup | SpecCategory) => {
        switch (tab) {
            case 'factories': return '파트너 공장 관리';
            case 'accounts': return '사용자 계정 관리';
            case 'approvals': return '가입 승인 대기';
            case 'UNIT': return '수량 단위 관리';
            case 'ORDER_STATUS': return '발주 진행 상태';
            case 'SUB_STATUS': return '상세 공정 단계';
            case 'boxType': return '박스 형태 (A/B/G형 등)';
            case 'paper': return '종이 재질 (원단)';
            case 'coating': return '가공 옵션 (코팅/박)';
        }
    };

    const getTabIcon = (tab: 'factories' | 'accounts' | 'approvals' | CommonCodeGroup | SpecCategory) => {
        switch (tab) {
            case 'factories': return <Factory className="w-4 h-4" />;
            case 'accounts': return <Users className="w-4 h-4" />;
            case 'approvals': return <UserPlus className="w-4 h-4" />;
            case 'UNIT': return <Tags className="w-4 h-4" />;
            case 'ORDER_STATUS': return <Activity className="w-4 h-4" />;
            case 'SUB_STATUS': return <Settings className="w-4 h-4" />;
            case 'boxType': return <Box className="w-4 h-4" />;
            case 'paper': return <BookOpen className="w-4 h-4" />;
            case 'coating': return <Filter className="w-4 h-4" />;
        }
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            {/* 상단 헤더 영역 */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b pb-5">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                        <Settings className="w-6 h-6 text-gray-600" />
                        시스템 설정
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        협력사(생산 공장) 및 박스 발주에 사용되는 기초 사양 마스터 데이터를 통합 관리합니다.
                    </p>
                </div>

                <button
                    onClick={
                        activeTab === 'factories' ? openAddFactoryModal :
                            activeTab === 'accounts' ? openAddAccountModal :
                                openAddSpecModal
                    }
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-colors text-sm"
                >
                    <Plus className="w-4 h-4" />
                    {activeTab === 'factories' ? '신규 공장 등록' :
                        activeTab === 'accounts' ? '신규 계정 발급' :
                            '신규 사양 등록'}
                </button>
            </div>

            {/* 탭 네비게이션 */}
            <div className="flex gap-2 border-b border-gray-200 pb-px mb-6 overflow-x-auto no-scrollbar">
                {(['factories', 'accounts', 'approvals', 'boxType', 'paper', 'coating'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex items-center gap-2 px-4 py-3 font-bold text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === tab
                            ? 'border-indigo-600 text-indigo-700'
                            : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-t-xl'
                            }`}
                    >
                        {getTabIcon(tab)} {getTabTitle(tab)}
                    </button>
                ))}
            </div>

            {/* 메인 컨텐츠 영역 (탭/섹션 기반으로 구성) */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="border-b border-gray-100 bg-gray-50/50 p-5">
                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        {getTabIcon(activeTab)} {getTabTitle(activeTab)} 마스터
                    </h2>
                    <p className="text-xs text-gray-500 mt-1 ml-7">
                        {activeTab === 'factories'
                            ? '발주 시 선택할 수 있는 다원테트라/외주 공장 리스트입니다.'
                            : activeTab === 'accounts'
                                ? '시스템에 접근할 수 있는 사용자(본사/공장)의 계정과 권한을 관리합니다.'
                                : activeTab === 'approvals'
                                    ? '카카오 소셜 등 외부 연동을 통해 시스템 접근을 요청한 사용자 목록입니다.'
                                    : '발주 시 선택할 수 있는 사양 옵션을 관리하며, 비활성화 시 발주 폼에서 숨겨집니다.'}
                    </p>
                </div>

                {activeTab === 'factories' ? (
                    /* 등록된 공장 리스트 뷰 */
                    <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 flex-wrap">
                        {factories.length > 0 ? (
                            factories.map((factory) => (
                                <div key={factory.id} className="border border-gray-200 rounded-xl p-5 hover:border-indigo-200 transition-colors group relative bg-white">
                                    <div className="absolute top-4 right-4 flex opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                                        <button
                                            onClick={() => openEditFactoryModal(factory)}
                                            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                            title="수정"
                                        >
                                            <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteFactory(factory.id, factory.name)}
                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="삭제"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                                            <Building2 className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="text-xs font-bold text-indigo-500 uppercase tracking-widest">{factory.id}</div>
                                            <h3 className="font-bold text-gray-900 text-lg leading-tight mt-0.5">{factory.name}</h3>
                                        </div>
                                    </div>

                                    <div className="space-y-2 mt-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                        <div className="flex items-center gap-2 text-sm">
                                            <div className="w-5 flex justify-center text-gray-400"><CheckCircle className="w-3.5 h-3.5" /></div>
                                            <span className="text-gray-500 font-medium w-12 shrink-0">담당자:</span>
                                            <span className="font-bold text-gray-800">{factory.contactName}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
                                            <div className="w-5 flex justify-center text-gray-400"><Phone className="w-3.5 h-3.5" /></div>
                                            <span className="text-gray-500 font-medium w-12 shrink-0">연락처:</span>
                                            <span className="font-medium text-gray-800">{factory.contactPhone}</span>
                                        </div>
                                        <div className="flex items-start gap-2 text-sm">
                                            <div className="w-5 flex justify-center text-gray-400 mt-0.5"><MapPin className="w-3.5 h-3.5" /></div>
                                            <span className="text-gray-500 font-medium w-12 shrink-0 leading-5">소재지:</span>
                                            <span className="font-medium text-gray-600 leading-5">{factory.address}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full py-16 flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                                <Factory className="w-12 h-12 text-gray-300 mb-3" />
                                <p className="font-bold text-gray-600 mb-1">등록된 협력사가 없습니다.</p>
                                <p className="text-sm">우측 상단의 버튼을 눌러 공장 정보를 등록해주세요.</p>
                            </div>
                        )}
                    </div>
                ) : activeTab === 'accounts' ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 tracking-wider">
                                    <th className="px-6 py-4 font-bold">사용자 (ID)</th>
                                    <th className="px-6 py-4 font-bold">디비전 (소속)</th>
                                    <th className="px-6 py-4 font-bold">권한 수준</th>
                                    <th className="px-6 py-4 font-bold text-center">계정 상태</th>
                                    <th className="px-6 py-4 font-bold text-right">관리</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {accounts.map(acc => (
                                    <tr key={acc.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700">
                                                    <UserCog className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-gray-900">{acc.name}</div>
                                                    <div className="text-xs text-gray-500">{acc.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${acc.role === 'ARCHETYPE' ? 'bg-indigo-50 text-indigo-700' :
                                                acc.role === 'DAWON' ? 'bg-emerald-50 text-emerald-700' :
                                                    'bg-amber-50 text-amber-700'
                                                }`}>
                                                {acc.role === 'ARCHETYPE' ? '본사 (아키타입)' :
                                                    acc.role === 'DAWON' ? '파트너 공장' : '외주 공장'}
                                            </span>
                                            {acc.factoryId && (
                                                <div className="text-xs text-gray-500 mt-1">
                                                    (연결: {factories.find(f => f.id === acc.factoryId)?.name || acc.factoryId})
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1.5">
                                                <Shield className={`w-4 h-4 ${acc.permissionLevel === 'admin' ? 'text-red-500' :
                                                    acc.permissionLevel === 'editor' ? 'text-blue-500' :
                                                        'text-gray-400'
                                                    }`} />
                                                <span className="text-sm font-bold text-gray-700">
                                                    {acc.permissionLevel === 'admin' ? '최고 관리자' :
                                                        acc.permissionLevel === 'editor' ? '작업 및 승인자' :
                                                            '조회 (읽기 전용)'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => toggleAccountActive(acc.id)}
                                                className={`px-3 py-1 text-xs font-bold rounded-full border ${acc.isActive ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-red-50 text-red-600 border-red-200'
                                                    }`}
                                            >
                                                {acc.isActive ? '활성' : '비활성 (잠김)'}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => openEditAccountModal(acc)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDeleteAccount(acc.id, acc.name)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : ['UNIT', 'ORDER_STATUS', 'SUB_STATUS'].includes(activeTab as string) ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 tracking-wider">
                                    <th className="px-6 py-4 font-bold">표시 순서</th>
                                    <th className="px-6 py-4 font-bold">코드 (Value)</th>
                                    <th className="px-6 py-4 font-bold">화면 표시명 (Label)</th>
                                    <th className="px-6 py-4 font-bold">설명 (비고)</th>
                                    <th className="px-6 py-4 font-bold text-center">사용 여부</th>
                                    <th className="px-6 py-4 font-bold text-right">관리</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {currentCodes.map(code => (
                                    <tr key={code.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium text-gray-500">{code.orderIndex}</td>
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                                                {code.codeValue}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-gray-900">{code.displayName}</span>
                                                {code.isSystem && (
                                                    <span className="px-1.5 py-0.5 bg-gray-100 text-gray-500 text-[10px] uppercase font-bold rounded">기본</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {code.description || <span className="text-gray-300">-</span>}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => toggleCodeActive(code.id)}
                                                className={`px-3 py-1 text-xs font-bold rounded-full border ${code.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-400 border-gray-200'
                                                    }`}
                                            >
                                                {code.isActive ? '사용 중' : '숨김'}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => openEditCodeModal(code)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteCode(code.id, code.displayName)}
                                                    disabled={code.isSystem}
                                                    title={code.isSystem ? "시스템 기본 코드는 삭제할 수 없습니다." : "삭제"}
                                                    className={`p-1.5 rounded-lg transition-colors ${code.isSystem ? 'text-gray-300 cursor-not-allowed' : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                                                        }`}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : activeTab === 'approvals' ? (
                    <div className="overflow-x-auto relative">
                        {isPendingLoading && (
                            <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                            </div>
                        )}
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 tracking-wider">
                                    <th className="px-6 py-4 font-bold">이름 (카카오 프로필)</th>
                                    <th className="px-6 py-4 font-bold">이메일</th>
                                    <th className="px-6 py-4 font-bold">요청 직군</th>
                                    <th className="px-6 py-4 font-bold text-center">요청 일시</th>
                                    <th className="px-6 py-4 font-bold text-right">승인 관리</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {pendingUsers.map(user => (
                                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-700">
                                                    <UserPlus className="w-4 h-4" />
                                                </div>
                                                <div className="font-bold text-gray-900">{user.full_name || '이름 없음'}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {user.email}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${user.role === 'ARCHETYPE' ? 'bg-indigo-50 text-indigo-700' :
                                                user.role === 'DAWON' ? 'bg-emerald-50 text-emerald-700' :
                                                    'bg-amber-50 text-amber-700'
                                                }`}>
                                                {user.role === 'ARCHETYPE' ? '본사 (아키타입)' :
                                                    user.role === 'DAWON' ? '다원테트라' : '외주 공장'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center text-sm text-gray-500">
                                            {new Date(user.created_at).toLocaleDateString()} {new Date(user.created_at).toLocaleTimeString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => {
                                                        if (confirm(`${user.full_name}님의 가입을 승인하시겠습니까?`)) {
                                                            approveUser(user.id)
                                                        }
                                                    }}
                                                    className="px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors flex items-center gap-1"
                                                >
                                                    <FileCheck className="w-3.5 h-3.5" />
                                                    승인
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        if (confirm(`가입을 반려하시겠습니까?`)) {
                                                            rejectUser(user.id)
                                                        }
                                                    }}
                                                    className="px-3 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center gap-1"
                                                >
                                                    <X className="w-3.5 h-3.5" />
                                                    반려
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {pendingUsers.length === 0 && !isPendingLoading && (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500 bg-gray-50/50">
                                            <div className="flex flex-col items-center justify-center">
                                                <CheckCircle className="w-8 h-8 text-emerald-400 mb-2" />
                                                <p className="font-bold text-gray-600 mb-1">대기 중인 승인 요청이 없습니다.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    /* 사양 마스터 데이터 뷰 (테이블 형태) */
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 tracking-wider">
                                    <th className="px-6 py-4 font-bold">규격 ID</th>
                                    <th className="px-6 py-4 font-bold">사양 이름</th>
                                    <th className="px-6 py-4 font-bold">설명 / 비고</th>
                                    <th className="px-6 py-4 font-bold text-center">노출 여부</th>
                                    <th className="px-6 py-4 font-bold text-right">관리</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {currentSpecs.map(spec => (
                                    <tr key={spec.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 text-xs font-bold text-indigo-500">{spec.id}</td>
                                        <td className="px-6 py-4 text-sm font-bold text-gray-900">{spec.name}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{spec.description || <span className="text-gray-400">-</span>}</td>
                                        <td className="px-6 py-4 text-center text-sm">
                                            <button
                                                onClick={() => toggleSpecActive(spec.id)}
                                                className={`px-3 py-1 text-xs font-bold rounded-full border ${spec.isActive ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-gray-100 text-gray-400 border-gray-200'
                                                    }`}
                                            >
                                                {spec.isActive ? '사용 중' : '숨김'}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => openEditSpecModal(spec)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDeleteSpec(spec.id, spec.name)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {currentSpecs.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500 bg-gray-50/50">
                                            <div className="flex flex-col items-center justify-center">
                                                <Search className="w-8 h-8 text-gray-300 mb-2" />
                                                <p className="font-bold text-gray-600 mb-1">등록된 사양 데이터가 없습니다.</p>
                                                <p className="text-xs">신규 데이터를 추가해주세요.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Factory 모달 창 (추가/수정 겸용) */}
            {isFactoryModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden scale-in-center">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Factory className="w-5 h-5 text-indigo-600" />
                                {editingFactoryId ? '협력사 정보 수정' : '신규 협력사 등록'}
                            </h2>
                            <button onClick={handleCloseFactoryModal} className="text-gray-400 hover:text-gray-600 hover:bg-gray-200 p-1.5 rounded-lg transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleFactorySubmit}>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">공장 (업체) 이름 *</label>
                                    <input
                                        type="text"
                                        required
                                        value={factoryFormData.name}
                                        onChange={(e) => setFactoryFormData({ ...factoryFormData, name: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                        placeholder="예: 다원테트라 제2공장"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1.5">담당자 이름 *</label>
                                        <input
                                            type="text"
                                            required
                                            value={factoryFormData.contactName}
                                            onChange={(e) => setFactoryFormData({ ...factoryFormData, contactName: e.target.value })}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                            placeholder="예: 홍길동 부장"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1.5">담당자 연락처 *</label>
                                        <input
                                            type="text"
                                            required
                                            value={factoryFormData.contactPhone}
                                            onChange={(e) => setFactoryFormData({ ...factoryFormData, contactPhone: e.target.value })}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                            placeholder="010-0000-0000"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">공장 소재지 주소</label>
                                    <input
                                        type="text"
                                        value={factoryFormData.address}
                                        onChange={(e) => setFactoryFormData({ ...factoryFormData, address: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                        placeholder="전체 도로명/지번 주소 입력"
                                    />
                                </div>
                            </div>

                            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={handleCloseFactoryModal}
                                    className="px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 bg-white border border-gray-300 rounded-lg transition-colors"
                                >
                                    취소
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
                                >
                                    {editingFactoryId ? '수정 완료' : '등록하기'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Account (사용자) 모달 창 */}
            {isAccountModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden scale-in-center">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Users className="w-5 h-5 text-indigo-600" />
                                {editingAccountId ? '사용자 계정 수정' : '신규 계정 발급'}
                            </h2>
                            <button onClick={handleCloseAccountModal} className="text-gray-400 hover:text-gray-600 hover:bg-gray-200 p-1.5 rounded-lg transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAccountSubmit}>
                            <div className="p-6 space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1.5">로그인 ID *</label>
                                        <input
                                            type="text"
                                            required
                                            value={accountFormData.username}
                                            onChange={(e) => setAccountFormData({ ...accountFormData, username: e.target.value })}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                            placeholder="예: admin123"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1.5">비밀번호 {editingAccountId && '(변경시에만 입력)'}</label>
                                        <input
                                            type="password"
                                            required={!editingAccountId}
                                            value={accountFormData.password || ''}
                                            onChange={(e) => setAccountFormData({ ...accountFormData, password: e.target.value })}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                            placeholder="비밀번호 설정"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">사용자 실명 또는 부서명 *</label>
                                    <input
                                        type="text"
                                        required
                                        value={accountFormData.name}
                                        onChange={(e) => setAccountFormData({ ...accountFormData, name: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                        placeholder="홍길동 과장"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1.5">소속 그룹 (디비전) *</label>
                                        <select
                                            value={accountFormData.role}
                                            onChange={(e) => setAccountFormData({ ...accountFormData, role: e.target.value as SystemRole })}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                        >
                                            <option value="ARCHETYPE">본사 (아키타입)</option>
                                            <option value="DAWON">내부 파트너 공장 (다원)</option>
                                            <option value="OUTSOURCE">외부 하청 공장 (외주)</option>
                                        </select>
                                    </div>

                                    {(accountFormData.role === 'DAWON' || accountFormData.role === 'OUTSOURCE') && (
                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 mb-1.5">담당 공장 맵핑 *</label>
                                            <select
                                                required
                                                value={accountFormData.factoryId}
                                                onChange={(e) => setAccountFormData({ ...accountFormData, factoryId: e.target.value })}
                                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                            >
                                                <option value="" disabled>공장을 선택하세요</option>
                                                {factories.map(f => (
                                                    <option key={f.id} value={f.id}>{f.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">시스템 권한 등급 *</label>
                                    <select
                                        value={accountFormData.permissionLevel}
                                        onChange={(e) => setAccountFormData({ ...accountFormData, permissionLevel: e.target.value as PermissionLevel })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                    >
                                        {accountFormData.role === 'ARCHETYPE' && <option value="admin">최고 관리자 (시스템 설정 및 전체 권한)</option>}
                                        <option value="editor">작업자 (발주/생산 등록 및 상태 변경 가능)</option>
                                        <option value="viewer">조회 전용 (데이터 열람만 가능)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={handleCloseAccountModal}
                                    className="px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 bg-white border border-gray-300 rounded-lg transition-colors"
                                >
                                    취소
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
                                >
                                    {editingAccountId ? '수정 완료' : '계정 생성'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Spec (사양) 모달 창 */}
            {isSpecModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden scale-in-center">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                {getTabIcon(activeTab)}
                                {editingSpecId ? '사양 정보 수정' : '신규 사양 등록'}
                            </h2>
                            <button onClick={handleCloseSpecModal} className="text-gray-400 hover:text-gray-600 hover:bg-gray-200 p-1.5 rounded-lg transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSpecSubmit}>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">사양 이름 *</label>
                                    <input
                                        type="text"
                                        required
                                        value={specFormData.name}
                                        onChange={(e) => setSpecFormData({ ...specFormData, name: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                        placeholder="예: SC마닐라 240g"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">설명 및 비고</label>
                                    <input
                                        type="text"
                                        value={specFormData.description}
                                        onChange={(e) => setSpecFormData({ ...specFormData, description: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                        placeholder="설명을 간단히 적어주세요"
                                    />
                                </div>
                            </div>

                            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={handleCloseSpecModal}
                                    className="px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 bg-white border border-gray-300 rounded-lg transition-colors"
                                >
                                    취소
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
                                >
                                    {editingSpecId ? '수정 완료' : '등록하기'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Common Code 모달 창 */}
            {isCodeModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden scale-in-center">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                {getTabIcon(activeTab)}
                                {editingCodeId ? '공통 코드 수정' : '신규 코드 추가'}
                            </h2>
                            <button onClick={handleCloseCodeModal} className="text-gray-400 hover:text-gray-600 hover:bg-gray-200 p-1.5 rounded-lg transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCodeSubmit}>
                            <div className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1.5">코드 시스템 값 *</label>
                                        <input
                                            type="text"
                                            required
                                            value={codeFormData.codeValue}
                                            onChange={(e) => setCodeFormData({ ...codeFormData, codeValue: e.target.value.toUpperCase() })}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-mono font-medium"
                                            placeholder="예: EA, 박스"
                                            disabled={!!editingCodeId && codes.find(c => c.id === editingCodeId)?.isSystem} // 시스템 코드는 value 변경 불가
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-1.5">화면 노출 순서</label>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            value={codeFormData.orderIndex}
                                            onChange={(e) => setCodeFormData({ ...codeFormData, orderIndex: parseInt(e.target.value) || 99 })}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">화면 표시명 (Label) *</label>
                                    <input
                                        type="text"
                                        required
                                        value={codeFormData.displayName}
                                        onChange={(e) => setCodeFormData({ ...codeFormData, displayName: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                        placeholder="예: 개, 발주 대기"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">설명 및 비고</label>
                                    <input
                                        type="text"
                                        value={codeFormData.description}
                                        onChange={(e) => setCodeFormData({ ...codeFormData, description: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-medium"
                                        placeholder="이 코드에 대한 설명"
                                    />
                                </div>
                            </div>

                            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={handleCloseCodeModal}
                                    className="px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 bg-white border border-gray-300 rounded-lg transition-colors"
                                >
                                    취소
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
                                >
                                    {editingCodeId ? '수정 완료' : '추가하기'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
