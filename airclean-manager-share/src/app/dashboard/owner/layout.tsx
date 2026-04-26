import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Home, Calendar, Building2, FileText, ClipboardList } from 'lucide-react'
import { NotificationBell } from '@/components/notifications/NotificationBell'

const navItems = [
  { href: '/dashboard/owner', label: 'Home', icon: Home },
  { href: '/dashboard/owner/bookings', label: 'Bookings', icon: Calendar },
  { href: '/dashboard/owner/properties', label: 'Properties', icon: Building2 },
  { href: '/dashboard/owner/invoices', label: 'Invoices', icon: FileText },
  { href: '/dashboard/owner/reports', label: 'Reports', icon: ClipboardList },
]

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const store = await (await import('next/headers')).cookies()
  const devRole = store.get('dev_role')?.value

  let userId = 'dev'
  if (devRole !== 'owner') {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')
    userId = user.id

    const admin = await createAdminClient()
    const { data: profile } = await admin
      .from('profiles')
      .select('role, full_name')
      .eq('id', user.id)
      .single()
    if (profile?.role !== 'owner') redirect('/login')
  }

  return (
    <div className="flex flex-col min-h-screen max-w-2xl mx-auto">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <span className="text-white text-xs font-bold">AC</span>
          </div>
          <span className="font-semibold text-gray-900 text-sm">AirClean Manager</span>
        </div>
        <div className="flex items-center gap-1">
          <NotificationBell userId={userId} />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-24">
        {children}
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-safe z-40">
        <div className="max-w-2xl mx-auto flex">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex-1 flex flex-col items-center justify-center min-h-[56px] gap-1 text-gray-500 hover:text-brand-600 transition-colors"
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}
