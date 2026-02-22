import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-8 tracking-tight">Box Factory ERP</h1>
      <p className="text-gray-500 mb-12">접속할 계정 권한을 선택하세요</p>

      <div className="w-full max-w-md space-y-4">
        <Link
          href="/archetype"
          className="block w-full py-4 px-6 text-center text-white font-bold bg-blue-600 rounded-xl hover:bg-blue-700 transition"
        >
          아키타입 (본사/총괄 관리자)
        </Link>
        <Link
          href="/dawon"
          className="block w-full py-4 px-6 text-center text-white font-bold bg-emerald-600 rounded-xl hover:bg-emerald-700 transition"
        >
          다원테트라 (내부 파트너 공장)
        </Link>
        <Link
          href="/outsource"
          className="block w-full py-4 px-6 text-center text-white font-bold bg-indigo-600 rounded-xl hover:bg-indigo-700 transition"
        >
          외주공장 (외부 생산 공장)
        </Link>
      </div>
    </div>
  );
}
