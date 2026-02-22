'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle2, Factory, Building2, Truck, Loader2 } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'

type RoleType = 'ARCHETYPE' | 'DAWON' | 'OUTSOURCE'

interface RoleOption {
    id: RoleType
    title: string
    description: string
    icon: React.ReactNode
    colorHint: string
}

const ROLES: RoleOption[] = [
    {
        id: 'ARCHETYPE',
        title: '아키타입 (본사 관리자)',
        description: '발주 등록, 협력사 관리, 정산 및 재고 통제 수행',
        icon: <Building2 className="w-8 h-8 text-blue-600" />,
        colorHint: 'bg-blue-50 border-blue-200 hover:border-blue-500 ring-blue-500'
    },
    {
        id: 'DAWON',
        title: '다원테트라 (내부 공장장)',
        description: '박스 생산 및 공정 관리, 납품 일정 업데이트 수행',
        icon: <Factory className="w-8 h-8 text-emerald-600" />,
        colorHint: 'bg-emerald-50 border-emerald-200 hover:border-emerald-500 ring-emerald-500'
    },
    {
        id: 'OUTSOURCE',
        title: '외주 협력공장',
        description: '할당받은 외주 작업 확인 및 생산 상태 완료 처리 등',
        icon: <Truck className="w-8 h-8 text-indigo-600" />,
        colorHint: 'bg-indigo-50 border-indigo-200 hover:border-indigo-500 ring-indigo-500'
    }
]

export default function RoleSelectPage() {
    const router = useRouter()
    const supabase = createClient()
    const { setUser } = useAuthStore()

    const [selectedRole, setSelectedRole] = useState<RoleType | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isCheckingSession, setIsCheckingSession] = useState(true)

    useEffect(() => {
        // Double check session to prevent skipping straight to app if already approved
        const checkStatus = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
                router.push('/login')
                return
            }

            const { data: profile } = await supabase
                .from('profiles')
                .select('approval_status, role')
                .eq('id', session.user.id)
                .single()

            if (profile?.approval_status === 'APPROVED') {
                router.push('/')
            } else {
                setIsCheckingSession(false)
            }
        }
        checkStatus()
    }, [supabase, router])

    const handleSubmit = async () => {
        if (!selectedRole) return

        setIsLoading(true)
        try {
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) throw new Error('No session')

            // Update user metadata first (to store chosen role for reference)
            await supabase.auth.updateUser({
                data: { role: selectedRole }
            })

            // Update public.profiles row
            const { error: profileError } = await supabase
                .from('profiles')
                .update({ role: selectedRole, approval_status: 'PENDING' })
                .eq('id', session.user.id)

            if (profileError) throw profileError

            // Optionally refresh session
            await supabase.auth.refreshSession()

            // Go to home, the middleware will catch the PENDING state and show a waiting page
            router.push('/')
            router.refresh()
        } catch (error) {
            console.error('Failed to request role approval', error)
            alert('승인 요청 중 문제가 발생했습니다. 관리자에게 문의해주세요.')
            setIsLoading(false)
        }
    }

    if (isCheckingSession) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
            <div className="max-w-xl w-full">
                {/* Header */}
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-black text-gray-900 mb-2">어떤 직군이신가요?</h1>
                    <p className="text-gray-500 font-medium">관리자 승인을 위해 본인의 소속을 선택해주세요.</p>
                </div>

                {/* Role List */}
                <div className="space-y-4">
                    {ROLES.map((role) => {
                        const isSelected = selectedRole === role.id
                        return (
                            <button
                                key={role.id}
                                type="button"
                                onClick={() => setSelectedRole(role.id)}
                                className={`w-full flex items-center p-6 rounded-2xl border-2 transition-all text-left relative overflow-hidden group 
                                    ${isSelected ? role.colorHint : 'bg-white border-gray-100 hover:border-gray-300 hover:shadow-sm'}
                                `}
                            >
                                <div className="shrink-0 mr-5">
                                    <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-sm">
                                        {role.icon}
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-gray-900 mb-1">{role.title}</h3>
                                    <p className="text-sm text-gray-500">{role.description}</p>
                                </div>
                                <div className={`ml-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                                    ${isSelected ? 'border-transparent bg-blue-600 text-white' : 'border-gray-300 text-transparent'}
                                `}>
                                    <CheckCircle2 className="w-4 h-4" />
                                </div>
                                {isSelected && (
                                    <div className="absolute inset-0 border-2 rounded-2xl pointer-events-none" style={{ borderColor: 'inherit' }} />
                                )}
                            </button>
                        )
                    })}
                </div>

                {/* Submit Action */}
                <div className="mt-10">
                    <button
                        onClick={handleSubmit}
                        disabled={!selectedRole || isLoading}
                        className="w-full py-4 px-6 bg-gray-900 hover:bg-black text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="w-6 h-6 animate-spin" />
                                승인 요청 중...
                            </>
                        ) : (
                            '선택한 직군으로 승인 요청'
                        )}
                    </button>
                    <p className="text-center text-xs text-gray-400 mt-4">
                        직군 선택 후 관리자가 내역을 확인하여 최종 승인합니다.
                    </p>
                </div>
            </div>
        </div>
    )
}
