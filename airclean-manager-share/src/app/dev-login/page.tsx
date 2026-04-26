import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

async function enterAs(role: string, dest: string) {
  'use server'
  const store = await cookies()
  store.set('dev_role', role, { httpOnly: true, sameSite: 'lax', maxAge: 86400 })
  redirect(dest)
}

async function enterAsAdmin() { 'use server'; await enterAs('admin', '/admin') }
async function enterAsOwner() { 'use server'; await enterAs('owner', '/dashboard/owner') }
async function enterAsCleaner() { 'use server'; await enterAs('cleaner', '/dashboard/cleaner') }

export default function DevLoginPage() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">🛠️</div>
          <h1 className="text-xl font-bold text-gray-900">Dev Access</h1>
          <p className="text-sm text-gray-500 mt-1">Choose a role to enter</p>
        </div>
        <div className="space-y-3">
          <form action={enterAsAdmin}>
            <button type="submit" className="w-full h-14 rounded-xl bg-purple-600 text-white font-semibold text-lg hover:bg-purple-700">
              Enter as Admin
            </button>
          </form>
          <form action={enterAsOwner}>
            <button type="submit" className="w-full h-14 rounded-xl bg-brand-500 text-white font-semibold text-lg hover:bg-brand-600">
              Enter as Owner
            </button>
          </form>
          <form action={enterAsCleaner}>
            <button type="submit" className="w-full h-14 rounded-xl bg-gray-700 text-white font-semibold text-lg hover:bg-gray-800">
              Enter as Cleaner
            </button>
          </form>
        </div>
        <p className="mt-6 text-xs text-center text-gray-400">Remove before production</p>
      </div>
    </div>
  )
}
