import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function RootPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role === 'owner') redirect('/dashboard/owner')
    if (profile?.role === 'cleaner') redirect('/dashboard/cleaner')
    if (profile?.role === 'admin') redirect('/admin')
  }

  // Landing for unauthenticated users
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center">
            <span className="text-white font-bold text-sm">AC</span>
          </div>
          <span className="font-bold text-gray-900">AirClean Manager</span>
        </div>
        <Link href="/login" className="text-sm font-medium text-brand-600 hover:underline min-h-[48px] flex items-center">
          Sign in
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-2xl mx-auto">
        <div className="w-20 h-20 rounded-3xl bg-brand-500 flex items-center justify-center mb-8 shadow-lg">
          <svg className="w-11 h-11 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Airbnb cleaning,<br className="sm:hidden" /> coordinated.
        </h1>
        <p className="text-lg text-gray-500 mb-10 max-w-md">
          Connect property owners and cleaners. Sync Airbnb calendars, auto-send reminders, log clean reports, and generate invoices — all from your phone.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
          <Link
            href="/register"
            className="flex-1 min-h-[52px] flex items-center justify-center bg-brand-500 text-white font-semibold rounded-2xl hover:bg-brand-600 transition-colors text-base"
          >
            Register as owner
          </Link>
          <Link
            href="/login"
            className="flex-1 min-h-[52px] flex items-center justify-center bg-white text-gray-700 font-semibold rounded-2xl border border-gray-200 hover:bg-gray-50 transition-colors text-base"
          >
            Sign in
          </Link>
        </div>

        <p className="mt-6 text-sm text-gray-400">
          Cleaners join via invite link from their property owner.
        </p>
      </main>

      <footer className="text-center py-6 text-xs text-gray-400">
        AirClean Manager · Built for Australian Airbnb hosts
      </footer>
    </div>
  )
}
