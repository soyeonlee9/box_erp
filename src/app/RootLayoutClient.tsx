'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/useAuthStore';
import { useOrderStore } from '@/store/useOrderStore';

export default function RootLayoutClient({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { setUser, isAuthenticated, user } = useAuthStore();
    const [isInitializing, setIsInitializing] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();

                if (session?.user) {
                    setUser({
                        id: session.user.id,
                        name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || '사용자',
                        role: session.user.user_metadata?.role || 'OUTSOURCE',
                    });
                }

                // Fetch initial orders
                await useOrderStore.getState().fetchOrders();

            } catch (error) {
                console.error("Auth initialization error:", error);
            } finally {
                setIsInitializing(false);
            }
        };

        initializeAuth();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
                setUser({
                    id: session.user.id,
                    name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || '사용자',
                    role: session.user.user_metadata?.role || 'OUTSOURCE',
                });
            } else {
                useAuthStore.getState().logout();
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    const isAuthPage = pathname === '/login' || pathname === '/';

    if (isInitializing) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-gray-50">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    // If it's the home page or login page, don't show the dashboard layout
    if (isAuthPage) {
        return <>{children}</>;
    }

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
            <Sidebar />
            <div className="flex flex-col flex-1 w-0 overflow-hidden">
                <Header />
                <main className="flex-1 relative overflow-y-auto focus:outline-none scroll-smooth">
                    <div className="py-8 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto space-y-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
