'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Zap, Mic, MicOff, Loader2 } from 'lucide-react'
import AIParsePreview from '@/components/AIParsePreview'
import type { ParsedTask } from '@/lib/types'

type Stage = 'input' | 'parsing' | 'preview'

const PLACEHOLDER = `Just brain dump everything on your mind...

"Reply to Alex about the proposal, need to renew car insurance by Friday, research standing desks, waiting on Jake to send over the designs, maybe learn Spanish someday, prep for Tuesday's meeting, submit expense report"`

function formatDuration(secs: number) {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

// Web Speech API — not fully typed in all TS versions; use any shim
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySpeechRecognition = any

export default function DumpPage() {
  const [stage, setStage]           = useState<Stage>('input')
  const [text, setText]             = useState('')
  const [tasks, setTasks]           = useState<ParsedTask[]>([])
  const [error, setError]           = useState<string | null>(null)

  // Voice state
  const [isRecording, setIsRecording]     = useState(false)
  const [interim, setInterim]             = useState('')
  const [recordingDuration, setDuration]  = useState(0)
  const [micError, setMicError]           = useState<string | null>(null)
  const [hasSpeechAPI, setHasSpeechAPI]   = useState(true)

  const textareaRef         = useRef<HTMLTextAreaElement>(null)
  const recognitionRef      = useRef<AnySpeechRecognition>(null)
  const baseTextRef         = useRef('')   // text snapshot when recording starts
  const finalTranscriptRef  = useRef('')   // accumulated final segments
  const timerRef            = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supported = !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
    setHasSpeechAPI(supported)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      recognitionRef.current?.stop()
    }
  }, [])

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop()
    if (timerRef.current) clearInterval(timerRef.current)
    setIsRecording(false)
    setDuration(0)
    setInterim('')

    // Commit accumulated transcript to text
    const newText = baseTextRef.current
      ? `${baseTextRef.current}\n${finalTranscriptRef.current}`.trim()
      : finalTranscriptRef.current.trim()

    if (newText) setText(newText)
    finalTranscriptRef.current = ''

    setTimeout(() => textareaRef.current?.focus(), 50)
  }, [])

  const startRecording = useCallback(() => {
    setMicError(null)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognitionAPI) {
      setMicError('Speech recognition is not supported in this browser. Try Chrome or Safari.')
      return
    }

    const recognition = new SpeechRecognitionAPI()
    recognition.continuous      = true
    recognition.interimResults  = true
    recognition.lang            = 'en-US'

    // Snapshot current text when recording starts
    baseTextRef.current = text
    finalTranscriptRef.current = ''

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let interimText = ''
      let newFinal = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          newFinal += transcript + ' '
        } else {
          interimText += transcript
        }
      }

      if (newFinal) {
        finalTranscriptRef.current += newFinal
        // Update textarea live with confirmed words
        const live = baseTextRef.current
          ? `${baseTextRef.current}\n${finalTranscriptRef.current}`.trim()
          : finalTranscriptRef.current.trim()
        setText(live)
      }

      setInterim(interimText)
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      if (event.error === 'not-allowed') {
        setMicError('Microphone access denied. Check your browser permissions.')
      } else if (event.error !== 'aborted') {
        setMicError(`Speech recognition error: ${event.error}`)
      }
      stopRecording()
    }

    recognition.onend = () => {
      // On iOS/mobile the recogniser may stop on its own — commit what we have
      if (recognitionRef.current === recognition) stopRecording()
    }

    recognition.start()
    recognitionRef.current = recognition
    setIsRecording(true)

    setDuration(0)
    timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000)
  }, [text, stopRecording])

  async function handleParse() {
    if (!text.trim()) return
    setError(null)
    setStage('parsing')

    try {
      const res = await fetch('/api/parse-dump', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })

      const data = await res.json() as { tasks?: ParsedTask[]; error?: string }

      if (!res.ok || data.error) throw new Error(data.error ?? 'Something went wrong')
      if (!data.tasks?.length) throw new Error("Couldn't find any tasks in that. Try being a bit more specific.")

      setTasks(data.tasks)
      setStage('preview')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parse failed')
      setStage('input')
    }
  }

  // ── Parsing stage ──────────────────────────────────────────────────────────
  if (stage === 'parsing') {
    return (
      <div
        style={{
          padding: '0 16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60dvh',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'var(--gradient-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '24px',
            boxShadow: '0 0 40px var(--color-accent-glow-strong)',
          }}
        >
          <Loader2 size={28} color="#fff" style={{ animation: 'spin 1s linear infinite' }} />
        </div>
        <h2
          style={{
            margin: '0 0 8px',
            fontSize: '22px',
            fontWeight: 700,
            fontFamily: 'var(--font-display)',
            color: 'var(--color-text-primary)',
            letterSpacing: '-0.01em',
          }}
        >
          Organising your brain…
        </h2>
        <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-tertiary)' }}>
          Claude is reading your dump and extracting tasks
        </p>
        <div style={{ width: '100%', maxWidth: '480px', marginTop: '36px' }}>
          {[1, 0.85, 0.7].map((opacity, i) => (
            <div key={i} className="skeleton" style={{ height: '72px', marginBottom: '8px', borderRadius: '12px', opacity }} />
          ))}
        </div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  // ── Preview stage ──────────────────────────────────────────────────────────
  if (stage === 'preview') {
    return (
      <div style={{ padding: '0 16px', paddingTop: '60px' }}>
        <AIParsePreview initialTasks={tasks} onBack={() => { setStage('input'); setTasks([]) }} />
      </div>
    )
  }

  // ── Input stage ────────────────────────────────────────────────────────────
  const canParse = text.trim().length > 0

  return (
    <div style={{ padding: '0 16px' }}>
      {/* Header */}
      <header style={{ paddingTop: '60px', paddingBottom: '28px' }}>
        <h1
          className="gradient-text"
          style={{
            margin: 0,
            fontSize: 'clamp(32px, 8vw, 42px)',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
          }}
        >
          Brain dump
        </h1>
        <p style={{ margin: '6px 0 0', fontSize: '14px', color: 'var(--color-text-tertiary)' }}>
          Get it all out. Claude will sort it.
        </p>
      </header>

      {/* Parse error */}
      {error && (
        <div
          style={{
            background: 'rgba(248, 113, 113, 0.08)',
            border: '1px solid rgba(248, 113, 113, 0.3)',
            borderRadius: '10px',
            padding: '10px 14px',
            marginBottom: '16px',
            fontSize: '13px',
            color: 'var(--color-danger)',
          }}
        >
          {error}
        </div>
      )}

      {/* Textarea */}
      <div style={{ position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={PLACEHOLDER}
          rows={14}
          style={{
            width: '100%',
            background: 'var(--color-surface)',
            border: `1px solid ${isRecording ? 'var(--color-danger)' : 'var(--color-border)'}`,
            borderRadius: '16px',
            color: 'var(--color-text-primary)',
            fontSize: '15px',
            fontFamily: 'var(--font-body)',
            lineHeight: 1.65,
            padding: '16px',
            paddingBottom: '40px',
            resize: 'none',
            outline: 'none',
            transition: 'border-color var(--duration-fast) ease, box-shadow var(--duration-fast) ease',
            boxShadow: isRecording ? '0 0 0 3px rgba(248, 113, 113, 0.15)' : 'none',
          }}
          onFocus={(e) => {
            if (!isRecording) {
              e.currentTarget.style.borderColor = 'var(--color-border-glow)'
              e.currentTarget.style.boxShadow = '0 0 0 3px var(--color-accent-glow)'
            }
          }}
          onBlur={(e) => {
            if (!isRecording) {
              e.currentTarget.style.borderColor = 'var(--color-border)'
              e.currentTarget.style.boxShadow = 'none'
            }
          }}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && canParse && !isRecording) handleParse()
          }}
          autoFocus
        />
        {text.length > 0 && (
          <span
            style={{
              position: 'absolute',
              bottom: '12px',
              right: '14px',
              fontSize: '11px',
              color: 'var(--color-text-tertiary)',
              opacity: 0.5,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {text.length}
          </span>
        )}
      </div>

      {/* Live interim transcript */}
      {isRecording && interim && (
        <div
          style={{
            marginTop: '6px',
            padding: '8px 12px',
            background: 'rgba(248, 113, 113, 0.06)',
            border: '1px solid rgba(248, 113, 113, 0.2)',
            borderRadius: '8px',
            fontSize: '13px',
            color: 'var(--color-text-tertiary)',
            fontStyle: 'italic',
            lineHeight: 1.5,
          }}
        >
          {interim}
        </div>
      )}

      {/* Mic error */}
      {micError && (
        <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--color-danger)', opacity: 0.85 }}>
          {micError}
        </div>
      )}

      {/* Action row */}
      <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
        {/* Mic button — hidden if browser doesn't support speech API */}
        {hasSpeechAPI && (
          <button
            onClick={isRecording ? stopRecording : startRecording}
            title={isRecording ? `Stop (${formatDuration(recordingDuration)})` : 'Voice input'}
            style={{
              width: '52px',
              height: '52px',
              flexShrink: 0,
              borderRadius: '14px',
              border: isRecording ? '2px solid var(--color-danger)' : '1px solid var(--color-border)',
              background: isRecording ? 'rgba(248, 113, 113, 0.12)' : 'var(--color-surface)',
              cursor: 'pointer',
              color: isRecording ? 'var(--color-danger)' : 'var(--color-text-secondary)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '2px',
              transition: 'all var(--duration-fast) ease',
              animation: isRecording ? 'record-ring 1.2s ease-out infinite' : 'none',
            }}
          >
            {isRecording ? (
              <>
                <MicOff size={18} />
                <span style={{ fontSize: '9px', fontWeight: 700, fontFamily: 'var(--font-body)', letterSpacing: '0.02em' }}>
                  {formatDuration(recordingDuration)}
                </span>
              </>
            ) : (
              <Mic size={18} />
            )}
          </button>
        )}

        {/* Parse button */}
        <button
          onClick={handleParse}
          disabled={!canParse || isRecording}
          style={{
            flex: 1,
            height: '52px',
            background: canParse && !isRecording ? 'var(--gradient-accent)' : 'var(--color-surface)',
            border: canParse && !isRecording ? 'none' : '1px solid var(--color-border)',
            borderRadius: '14px',
            cursor: canParse && !isRecording ? 'pointer' : 'default',
            color: canParse && !isRecording ? '#fff' : 'var(--color-text-tertiary)',
            fontSize: '15px',
            fontWeight: 600,
            fontFamily: 'var(--font-body)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all var(--duration-fast) ease',
          }}
        >
          <Zap size={16} />
          {isRecording ? 'Stop recording first' : 'Organise with AI'}
          {!isRecording && (
            <span style={{ fontSize: '11px', opacity: 0.7, fontWeight: 400 }}>⌘↵</span>
          )}
        </button>
      </div>

      <p style={{ marginTop: '12px', textAlign: 'center', fontSize: '12px', color: 'var(--color-text-tertiary)', opacity: 0.6 }}>
        {hasSpeechAPI ? "Tap the mic to speak, or just type. Don't filter yourself." : "Type everything — tasks, worries, ideas. Don't filter yourself."}
      </p>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
