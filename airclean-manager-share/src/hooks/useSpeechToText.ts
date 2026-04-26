'use client'

import { useCallback, useRef, useState, useEffect } from 'react'

interface UseSpeechToTextOptions {
  onTranscript: (text: string) => void
}

// Use any to avoid missing DOM lib types for SpeechRecognition
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyWindow = Window & Record<string, any>

export function useSpeechToText({ onTranscript }: UseSpeechToTextOptions) {
  const [isRecording, setIsRecording] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    const win = window as AnyWindow
    setIsSupported(!!(win.SpeechRecognition ?? win.webkitSpeechRecognition))
  }, [])

  const startRecording = useCallback(() => {
    const win = window as AnyWindow
    const SR = win.SpeechRecognition ?? win.webkitSpeechRecognition
    if (!SR) return

    const recognition = new SR()
    recognition.lang = 'en-AU'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.continuous = false

    recognition.onresult = (event: { results: { [n: number]: { [n: number]: { transcript: string } } } }) => {
      const transcript = event.results[0][0].transcript
      onTranscript(transcript)
    }
    recognition.onend = () => setIsRecording(false)
    recognition.onerror = () => setIsRecording(false)

    recognitionRef.current = recognition
    recognition.start()
    setIsRecording(true)
  }, [onTranscript])

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop()
    setIsRecording(false)
  }, [])

  return { isRecording, isSupported, startRecording, stopRecording }
}
