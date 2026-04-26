'use client'

const EMOJIS = [
  { value: 1, emoji: '😱', label: 'Terrible' },
  { value: 2, emoji: '🙁', label: 'Bad' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '✨', label: 'Excellent' },
]

interface Props {
  value: number | null
  onChange: (value: number) => void
}

export function EmojiRating({ value, onChange }: Props) {
  return (
    <div className="flex gap-2 justify-between">
      {EMOJIS.map(({ value: v, emoji, label }) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`flex-1 min-h-[60px] flex flex-col items-center justify-center rounded-xl border-2 transition-all
            ${value === v
              ? 'border-brand-500 bg-brand-50 scale-105'
              : 'border-gray-200 hover:border-gray-300'
            }`}
          title={label}
        >
          <span className="text-2xl leading-none">{emoji}</span>
          <span className="text-[10px] text-gray-400 mt-1 hidden xs:block">{label}</span>
        </button>
      ))}
    </div>
  )
}
