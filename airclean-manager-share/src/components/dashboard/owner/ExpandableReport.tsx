'use client'

import { useState } from 'react'
import { Card, CardTitle } from '@/components/ui/Card'
import { CleanStatusBadge } from '@/components/ui/Badge'
import { formatDate, formatTime } from '@/lib/formatters'
import { ChevronDown, ChevronUp, Camera } from 'lucide-react'

const EMOJI_MAP = ['', '😱', '🙁', '😐', '🙂', '✨']

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ExpandableReport({ clean }: { clean: any }) {
  const [expanded, setExpanded] = useState(false)
  const report = clean.report

  return (
    <Card onClick={() => setExpanded(!expanded)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <CardTitle>{clean.properties?.nickname}</CardTitle>
          <p className="text-sm text-gray-500 mt-0.5">
            {formatDate(clean.created_at)} · {clean.cleaners?.business_name}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <CleanStatusBadge status={clean.status} />
            {report?.cleanliness_rating && (
              <span className="text-lg">{EMOJI_MAP[report.cleanliness_rating]}</span>
            )}
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400 mt-1" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400 mt-1" />
        )}
      </div>

      {expanded && report && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-2.5">
          {clean.arrival_time && clean.departure_time && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Time</span>
              <span className="font-medium">{formatTime(clean.arrival_time)} – {formatTime(clean.departure_time)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Bins taken out</span>
            <span className={report.bins_taken_out ? 'text-green-600 font-medium' : 'text-red-500 font-medium'}>
              {report.bins_taken_out ? 'Yes' : 'No'}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Dishes</span>
            <span className="font-medium capitalize">{report.dishes_status}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Property tidy</span>
            <span className={report.property_tidy ? 'text-green-600 font-medium' : 'text-red-500 font-medium'}>
              {report.property_tidy ? 'Yes' : 'No'}
            </span>
          </div>
          {report.breakages_reported && (
            <div className="text-sm">
              <span className="text-red-500 font-medium">⚠️ Breakages: </span>
              <span>{report.breakages_notes}</span>
            </div>
          )}
          {report.additional_notes && (
            <div className="text-sm">
              <p className="text-gray-500 mb-1">Notes</p>
              <p className="text-gray-700">{report.additional_notes}</p>
            </div>
          )}
          {clean.photos?.length > 0 && (
            <div>
              <p className="text-sm text-gray-500 mb-2 flex items-center gap-1">
                <Camera className="w-4 h-4" /> Photos ({clean.photos.length})
              </p>
              <div className="flex gap-2 flex-wrap">
                {clean.photos.map((url: string, i: number) => (
                  <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                    <img src={url} alt={`Photo ${i + 1}`} className="w-16 h-16 object-cover rounded-lg border border-gray-200" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
