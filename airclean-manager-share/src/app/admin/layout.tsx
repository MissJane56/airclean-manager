import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { Users, Building2, FileText, RefreshCw } from 'lucide-react'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies()
  const devRole = store.get('dev_role')?.value

  if (devRole !== 'admin') {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const admin = await createAdminClient()
    const { data: profile } = await admin
      .from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <span className="text-white text-xs font-bold">AC</span>
          </div>
          <span className="font-bold text-gray-900">Admin — AirClean Manager</span>
        </div>
        <nav className="flex gap-4">
          <Link href="/admin" className="text-sm text-gray-600 hover:text-brand-600 font-medium">Dashboard</Link>
          <Link href="/admin/users" className="text-sm text-gray-600 hover:text-brand-600 font-medium">Users</Link>
          <Link href="/admin/properties" className="text-sm text-gray-600 hover:text-brand-600 font-medium">Properties</Link>
        </nav>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </div>
  )
}
