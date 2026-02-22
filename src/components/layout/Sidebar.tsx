'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Package, ClipboardList, Settings, CheckCircle, Users, Banknote, Store } from 'lucide-react';

export function Sidebar() {
    const { user } = useAuthStore();
    const pathname = usePathname();

    if (!user) return null;

    const role = user.role;

    // Define navigation links based on role
    const getNavLinks = () => {
        switch (role) {
            case 'ARCHETYPE':
                return [
                    { name: '통합 대시보드', href: '/archetype', icon: LayoutDashboard },
                    { name: 'B2B 발주 관리', href: '/archetype/orders', icon: Package },
                    { name: 'B2C 발주 관리', href: '/archetype/b2c-orders', icon: Store },
                    { name: '승인/반려 내역', href: '/archetype/approvals', icon: CheckCircle },
                    { name: '재고 통합 관리', href: '/archetype/inventory', icon: ClipboardList },
                    { name: '거래처(브랜드) 관리', href: '/archetype/clients', icon: Users },
                    { name: '정산 관리', href: '/archetype/settlements', icon: Banknote },
                    { name: '시스템 설정', href: '/archetype/settings', icon: Settings },
                ];
            case 'DAWON':
                return [
                    { name: '생산 현황', href: '/dawon', icon: LayoutDashboard },
                    { name: '작업 지시서', href: '/dawon/orders', icon: ClipboardList },
                ];
            case 'OUTSOURCE':
                return [
                    { name: '할당된 작업', href: '/outsource', icon: Package },
                    { name: '생산 실적 등록', href: '/outsource/report', icon: CheckCircle },
                ];
            default:
                return [];
        }
    };

    const navLinks = getNavLinks();

    return (
        <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col flex-shrink-0 z-10 shadow-sm relative">
            <div className="h-16 flex items-center px-6 border-b border-gray-200">
                <Link href="/" className="flex items-center hover:opacity-80 transition">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                        <span className="text-white font-bold text-lg">B</span>
                    </div>
                    <span className="text-xl font-extrabold text-gray-900 tracking-tight">
                        Box ERP
                    </span>
                </Link>
            </div>

            <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 px-3">
                    Menu
                </div>
                {navLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);

                    return (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-blue-50 text-blue-700 shadow-sm"
                                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                            )}
                        >
                            <Icon className={cn("w-5 h-5", isActive ? "text-blue-700" : "text-gray-400 group-hover:text-gray-600")} />
                            {link.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-200">
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-xs text-gray-500 font-medium">Box Factory ERP v1.0</p>
                    <p className="text-[10px] text-gray-400 mt-1">Prototype</p>
                </div>
            </div>
        </aside>
    );
}
