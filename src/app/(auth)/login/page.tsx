import { LoginForm } from '@/components/domain/LoginForm';

export default function LoginPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">

                {/* Header Section */}
                <div className="bg-blue-600 p-8 text-center">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                        <span className="text-white font-extrabold text-3xl">B</span>
                    </div>
                    <h1 className="text-2xl font-extrabold text-white tracking-tight">Box Factory ERP</h1>
                    <p className="text-blue-100 text-sm mt-2 opacity-90">파트너십 스토어 및 공장 통합 관리 시스템</p>
                </div>

                {/* Form Section */}
                <div className="p-8">
                    <LoginForm />
                </div>

                {/* Footer */}
                <div className="bg-gray-50 p-4 border-t border-gray-100 text-center">
                    <p className="text-xs text-gray-400 font-medium tracking-wide">
                        &copy; {new Date().getFullYear()} Archetype ERP. All rights reserved.
                    </p>
                </div>

            </div>
        </div>
    )
}
