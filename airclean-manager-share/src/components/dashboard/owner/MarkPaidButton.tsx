'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { showToast } from '@/components/ui/Toast'
import { formatCurrency } from '@/lib/formatters'

interface Props {
  invoiceId: string
  amount: number
  cleanerName: string
}

export function MarkPaidButton({ invoiceId, amount, cleanerName }: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleConfirm() {
    setLoading(true)
    const res = await fetch('/api/mark-invoice-paid', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceId }),
    })
    if (res.ok) {
      showToast('Payment recorded', 'success')
      setOpen(false)
      router.refresh()
    } else {
      const { error } = await res.json()
      showToast(error || 'Failed to update', 'error')
    }
    setLoading(false)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="mt-3 w-full min-h-[48px] flex items-center gap-3 rounded-xl border-2 border-dashed border-gray-300 text-gray-500 px-4 hover:border-green-400 hover:text-green-600 transition-colors"
      >
        <span className="w-5 h-5 rounded border-2 border-current flex-shrink-0" />
        <span className="text-sm font-medium">Mark as paid</span>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Confirm payment">
        <p className="text-gray-600 mb-6">
          Confirm payment of{' '}
          <strong className="text-gray-900">{formatCurrency(amount)}</strong>{' '}
          to <strong className="text-gray-900">{cleanerName}</strong>?
        </p>
        <div className="flex gap-3">
          <Button size="lg" onClick={handleConfirm} disabled={loading} className="flex-1">
            {loading ? 'Confirming…' : 'Confirm'}
          </Button>
          <Button variant="secondary" size="lg" onClick={() => setOpen(false)} className="flex-1">
            Cancel
          </Button>
        </div>
      </Modal>
    </>
  )
}
