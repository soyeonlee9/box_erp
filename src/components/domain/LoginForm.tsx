'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Loader2, KeyRound, Mail, AlertCircle, MessageCircle } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'

export function LoginForm() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isKakaoLoading, setIsKakaoLoading] = useState(false)

    const router = useRouter()
    const supabase = createClient()
    const { setUser } = useAuthStore()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (error) {
                throw error
            }

            if (data.user) {
                // Sync to Zustand store for local fast UI access
                setUser({
                    id: data.user.id,
                    name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || '관리자',
                    role: data.user.user_metadata?.role || 'OUTSOURCE',
                })

                // Redirect to main dashboard
                router.push('/')
                router.refresh()
            }
        } catch (err: any) {
            setError(err.message || '로그인에 실패했습니다. 이메일과 비밀번호를 확인해주세요.')
        } finally {
            setIsLoading(false)
        }
    }
    const handleKakaoLogin = async () => {
        setIsKakaoLoading(true)
        setError(null)
        try {
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'kakao',
                options: {
                    redirectTo: `${window.location.origin}/api/auth/callback`,
                    queryParams: {
                        prompt: 'login'
                    }
                }
            })
            if (error) throw error
            // Supabase auth with OAuth handles the exact redirection automatically
        } catch (err: any) {
            setError(err.message || '카카오 로그인 연동에 실패했습니다.')
            setIsKakaoLoading(false)
        }
    }
    return (
        <form onSubmit={handleLogin} className="flex flex-col items-center justify-center p-4">

            {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700 font-medium">{error}</p>
                </div>
            )}

            <div className="text-center mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-2">파트너사 전용 로그인</h2>
                <p className="text-sm text-gray-500">본 시스템은 사전에 허가된 계정만 접근 가능합니다.</p>
            </div>

            <button
                type="button"
                onClick={handleKakaoLogin}
                disabled={isKakaoLoading || isLoading}
                className="w-full max-w-sm py-4 px-4 bg-[#FEE500] hover:bg-[#FADC00] text-[#191919] rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm border border-[#FEE500]/20"
            >
                {isKakaoLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <MessageCircle className="w-5 h-5 fill-[#191919]" />
                )}
                {isKakaoLoading ? '카카오 연동 중...' : '카카오 로그인'}
            </button>

        </form>
    )
}
