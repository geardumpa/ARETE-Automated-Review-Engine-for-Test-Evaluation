import Link from 'next/link';
import { ReactNode, useState } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';

const DEV_AUTH = process.env.NEXT_PUBLIC_DEV_AUTH === 'true';

export default function Layout({ children }: { children: ReactNode }) {
  const { data: session } = useSession ? useSession() : { data: null };
  // If DEV_AUTH is true, use a mocked local session object
  const [mockSession] = useState(DEV_AUTH ? { user: { name: 'Dev Teacher', email: 'dev@example.com' } } : null);
  const effectiveSession = DEV_AUTH ? mockSession : session;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow h-screen sticky top-0">
          <div className="px-6 py-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center text-white font-bold">IA</div>
              <h1 className="text-lg font-semibold">Item Analysis</h1>
            </div>
            <nav className="mt-6">
              <Link href="/"><a className="block py-2 px-2 rounded hover:bg-gray-50">Dashboard</a></Link>
              <Link href="/upload"><a className="block py-2 px-2 rounded hover:bg-gray-50">Upload Data</a></Link>
              <Link href="/analysis"><a className="block py-2 px-2 rounded hover:bg-gray-50">Analysis</a></Link>
              <Link href="/item-bank"><a className="block py-2 px-2 rounded hover:bg-gray-50">Item Bank</a></Link>
              <Link href="/reports"><a className="block py-2 px-2 rounded hover:bg-gray-50">Reports</a></Link>
            </nav>
          </div>
        </aside>

        <div className="flex-1">
          {/* Header */}
          <header className="bg-slate-800 text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-medium">Analysis Dashboard</h2>
            </div>
            <div className="flex items-center gap-4">
              {effectiveSession?.user ? (
                <>
                  <div className="text-sm">{effectiveSession.user.name ?? effectiveSession.user.email}</div>
                  {!DEV_AUTH ? (
                    <button onClick={() => signOut()} className="bg-red-600 px-3 py-1 rounded">Sign out</button>
                  ) : (
                    <div className="text-xs italic text-gray-200 px-3 py-1">Dev mode</div>
                  )}
                </>
              ) : (
                <button onClick={() => signIn()} className="bg-blue-500 px-3 py-1 rounded">Sign in</button>
              )}
            </div>
          </header>

          <main className="p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}