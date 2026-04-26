'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { showToast } from '@/components/ui/Toast'

export function ApproveDeclineButtons({ pcId }: { pcId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState<'approve' | 'decline' | null>(null)

  async function handleAction(action: 'approve' | 'decline') {
    setLoading(action)
    const supabase = createClient()
    const status = action === 'approve' ? 'approved' : 'declined'
    const { error } = await supabase
      .from('property_cleaners')
      .update({ status })
      .eq('id', pcId)
    if (error) {
      showToast(error.message, 'error')
    } else {
      showToast(action === 'approve' ? 'Cleaner approved!' : 'Request declined', action === 'approve' ? 'success' : 'info')
      router.refresh()
    }
    setLoading(null)
  }

  return (
    <div className="flex gap-2 mt-3">
      <button
        onClick={() => handleAction('approve')}
        disabled={!!loading}
        className="flex-1 min-h-[48px] rounded-xl bg-green-500 text-white font-semibold text-sm disabled:opacity-50"
      >
        {loading === 'approve' ? '…' : '✓ Approve'}
      </button>
      <button
        onClick={() => handleAction('decline')}
        disabled={!!loading}
        className="flex-1 min-h-[48px] rounded-xl border-2 border-gray-300 text-gray-600 font-semibold text-sm disabled:opacity-50"
      >
        {loading === 'decline' ? '…' : '✗ Decline'}
      </button>
    </div>
  )
}
