'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'next/navigation';
import { LogOut, Menu, UserCircle, Bell } from 'lucide-react';
import { ROLES } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';

export function Header() {
    const { user, logout } = useAuthStore();
    const router = useRouter();
    const supabase = createClient();

    if (!user) return null;

    const handleLogout = async () => {
        await supabase.auth.signOut();
        logout();
        router.push('/login');
    };

    return (
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 z-10 shadow-sm">
            <div className="flex items-center gap-4">
                {/* Mobile menu button */}
                <button className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                    <Menu className="w-5 h-5" />
                </button>
                <div className="hidden sm:flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                    <span className="text-sm font-bold text-gray-900 bg-gray-100 px-3 py-1 rounded-full border border-gray-200">
                        {ROLES[user.role]} {user.factoryName ? `<${user.factoryName}>` : ''}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-5">
                <div className="flex items-center gap-3">
                    <div className="hidden sm:flex flex-col items-end">
                        <span className="text-sm font-bold text-gray-900">{user.name}</span>
                    </div>
                    <div className="w-9 h-9 bg-gradient-to-tr from-blue-100 to-indigo-100 rounded-full flex items-center justify-center border border-blue-200">
                        <UserCircle className="w-6 h-6 text-blue-600" />
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="flex items-center justify-center w-9 h-9 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                    title="홈으로 (로그아웃)"
                >
                    <LogOut className="w-4 h-4 ml-0.5" />
                </button>
            </div>
        </header>
    );
}
