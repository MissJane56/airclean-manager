'use client'

import { Mic, MicOff } from 'lucide-react'
import { useSpeechToText } from '@/hooks/useSpeechToText'

interface MicButtonProps {
  onTranscript: (text: string) => void
}

export function MicButton({ onTranscript }: MicButtonProps) {
  const { isRecording, isSupported, startRecording, stopRecording } = useSpeechToText({ onTranscript })

  if (!isSupported) {
    return (
      <span title="Voice input not supported in this browser" className="p-2 text-gray-300 cursor-not-allowed">
        <MicOff className="w-5 h-5" />
      </span>
    )
  }

  return (
    <button
      type="button"
      onClick={isRecording ? stopRecording : startRecording}
      className={`min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl transition-colors
        ${isRecording
          ? 'bg-red-100 text-red-600'
          : 'bg-gray-100 text-gray-500 hover:bg-brand-50 hover:text-brand-600'
        }`}
      title={isRecording ? 'Stop recording' : 'Start voice input'}
    >
      {isRecording ? (
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <Mic className="w-4 h-4" />
        </span>
      ) : (
        <Mic className="w-5 h-5" />
      )}
    </button>
  )
}
