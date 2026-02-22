'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Loader2, KeyRound, Mail, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'

export function LoginForm() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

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

    return (
        <form onSubmit={handleLogin} className="space-y-5">

            {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700 font-medium">{error}</p>
                </div>
            )}

            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
                    이메일 계정
                </label>
                <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@example.com"
                        required
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm font-medium"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
                    비밀번호
                </label>
                <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm font-medium"
                    />
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading || !email || !password}
                className="w-full py-3.5 px-4 bg-gray-900 hover:bg-black text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-md"
            >
                {isLoading ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        인증 진행 중...
                    </>
                ) : (
                    '로그인'
                )}
            </button>

            {/* For Prototype Demo purpose */}
            <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                <p className="text-xs text-gray-400 font-medium mb-3">테스트용 기본 계정</p>
                <div className="flex flex-col gap-2">
                    <button
                        type="button"
                        onClick={() => { setEmail('archetype@box.com'); setPassword('12341234'); }}
                        className="text-xs py-1.5 px-3 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold rounded-lg transition-colors w-full"
                    >
                        본사(아키타입) 관리자 자동입력
                    </button>
                    <button
                        type="button"
                        onClick={() => { setEmail('dawon@box.com'); setPassword('12341234'); }}
                        className="text-xs py-1.5 px-3 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold rounded-lg transition-colors w-full"
                    >
                        다원테트라 파트너 자동입력
                    </button>
                    <button
                        type="button"
                        onClick={() => { setEmail('outsource@box.com'); setPassword('12341234'); }}
                        className="text-xs py-1.5 px-3 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold rounded-lg transition-colors w-full"
                    >
                        외주업체 자동입력
                    </button>
                </div>
            </div>

        </form>
    )
}
