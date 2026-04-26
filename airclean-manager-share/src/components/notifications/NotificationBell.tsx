'use client'

import { Bell } from 'lucide-react'
import { useState } from 'react'
import { useRealtimeNotifications } from '@/hooks/useRealtime'
import { Modal } from '@/components/ui/Modal'
import { formatDateTime } from '@/lib/formatters'

interface Props {
  userId: string
}

export function NotificationBell({ userId }: Props) {
  const { notifications, unreadCount, markAllRead } = useRealtimeNotifications(userId)
  const [open, setOpen] = useState(false)

  function handleOpen() {
    setOpen(true)
    if (unreadCount > 0) markAllRead()
  }

  return (
    <>
      <button
        onClick={handleOpen}
        className="relative min-h-[48px] min-w-[48px] flex items-center justify-center rounded-full hover:bg-gray-100"
      >
        <Bell className="w-6 h-6 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Notifications">
        {notifications.length === 0 ? (
          <p className="text-center text-gray-400 py-8">No notifications yet</p>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {notifications.map(n => (
              <div key={n.id} className={`p-3 rounded-xl text-sm ${n.read ? 'bg-gray-50' : 'bg-brand-50'}`}>
                <p className="text-gray-900">{n.message}</p>
                <p className="text-gray-400 text-xs mt-1">{formatDateTime(n.sent_at)}</p>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </>
  )
}
