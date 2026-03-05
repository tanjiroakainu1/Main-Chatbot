import { useState, useRef, useEffect } from 'react'
import { sendMessage, getWorkingModel, type ChatMessage } from './lib/openrouter'
import { InfoModal } from './components/InfoModal'
import { ParticleBackground } from './components/ParticleBackground'
import { Avatar } from './components/Avatar'
import { CHATBOT_NAME, SYSTEM_PROMPT, TAGLINE } from './data/developerInfo'

interface Message {
  id: string
  role: 'user' | 'model'
  text: string
  error?: boolean
}

/** API key must be named exactly VITE_OPENROUTER_API_KEY (Vite exposes only VITE_* at build time). */
const apiKey = (import.meta.env.VITE_OPENROUTER_API_KEY ?? '').trim()

/** Only hide raw API error text from the user; models are unchanged. */
function sanitizeErrorDisplay(msg: string): string {
  const lower = msg.toLowerCase().replace(/^error:\s*/i, '').trim()
  if (!lower) return 'Something went wrong. Please try again.'
  if (lower.includes('user not found')) return 'Add VITE_OPENROUTER_API_KEY in Vercel → Project Settings → Environment Variables, then redeploy.'
  if (lower.includes('provider') && (lower.includes('returned') || lower.includes('error'))) return 'Service temporarily unavailable. Please try again.'
  if (lower.includes('server error') || lower.includes('internal error')) return 'Service temporarily unavailable. Please try again.'
  return msg.startsWith('Error:') ? msg.replace(/^Error:\s*/i, '').trim() || 'Something went wrong. Please try again.' : msg
}

function toOpenRouterMessages(messages: Message[]): ChatMessage[] {
  return messages
    .filter((m) => !m.error)
    .map((m) => ({
      role: m.role === 'model' ? 'assistant' : 'user',
      content: m.text,
    }))
}

function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [modelStatus, setModelStatus] = useState<'idle' | 'resolving' | 'ready' | 'error'>('idle')
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [showInfo, setShowInfo] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (!apiKey) {
      setModelStatus('error')
      const isVercel = typeof window !== 'undefined' && window.location.hostname.includes('vercel.app')
      setConnectionError(isVercel ? 'Add VITE_OPENROUTER_API_KEY in Project Settings → Environment Variables, then redeploy.' : 'Set VITE_OPENROUTER_API_KEY in .env')
      return
    }
    setModelStatus('resolving')
    getWorkingModel(apiKey)
      .then(() => {
        setModelStatus('ready')
        setConnectionError(null)
      })
      .catch((err) => {
        setModelStatus('error')
        const raw = err instanceof Error ? err.message : 'Connection failed'
        setConnectionError(sanitizeErrorDisplay(raw))
      })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || loading || !apiKey) return

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', text }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    const openRouterMessages: ChatMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...toOpenRouterMessages(messages),
      { role: 'user', content: text },
    ]

    try {
      const reply = await sendMessage(apiKey, openRouterMessages)
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: 'model', text: reply },
      ])
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      const message = sanitizeErrorDisplay(raw)
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'model',
          text: message,
          error: true,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col relative">
      <ParticleBackground />
      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
      <header className="bg-[#0a0a0f]/90 backdrop-blur-md border-b border-cyan-500/30 text-white pt-safe px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2 sm:gap-3 shrink-0 relative z-10">
        <div className="min-w-0 flex-1">
          <h1 className="text-base sm:text-xl font-semibold truncate text-cyan-400">{CHATBOT_NAME}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5 truncate">
            {modelStatus === 'ready'
              ? TAGLINE
              : modelStatus === 'resolving'
                ? 'Connecting…'
                : modelStatus === 'error'
                  ? (connectionError ?? 'API key missing or invalid')
                  : TAGLINE}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowInfo(true)}
          className="shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-lg text-cyan-400/80 hover:bg-cyan-500/20 hover:text-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 touch-manipulation"
          title="Developer & service info"
          aria-label="Open developer info"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      </header>

      <main className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain p-3 sm:p-4 space-y-5 sm:space-y-6 max-w-2xl w-full mx-auto relative z-10 chat-scroll">
        {messages.length === 0 && (
          <div className="text-center py-8 sm:py-12 px-4">
            <p className="text-slate-400 text-sm sm:text-base">
              Say hello or ask anything.
            </p>
            <p className="text-cyan-400/80 text-xs sm:text-sm mt-2">
              {CHATBOT_NAME} — {TAGLINE}
            </p>
          </div>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-4 sm:gap-5 ${m.role === 'user' ? 'justify-end flex-row-reverse' : 'justify-start'}`}
          >
            <Avatar role={m.role} className="mt-0.5 shrink-0" />
            <div
              className={`max-w-[75%] sm:max-w-[80%] min-w-0 rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 border shadow-sm ${
                m.role === 'user'
                  ? 'bg-cyan-500/25 text-cyan-50 border-cyan-400/50 rounded-br-md shadow-[0_2px_12px_rgba(34,211,238,0.12)]'
                  : m.error
                    ? 'bg-red-950/70 text-red-200 border-red-400/50 rounded-bl-md shadow-[0_2px_8px_rgba(248,113,113,0.15)]'
                    : 'bg-slate-800/90 text-slate-100 border-slate-500/50 rounded-bl-md backdrop-blur-sm shadow-[0_2px_12px_rgba(15,23,42,0.5)]'
              }`}
            >
              <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap break-words">{m.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-start gap-4 sm:gap-5 justify-start">
            <Avatar role="model" className="mt-0.5 shrink-0" />
            <div className="bg-slate-800/90 rounded-2xl rounded-bl-md px-4 py-3 sm:px-5 sm:py-3.5 border border-slate-500/50 backdrop-blur-sm shadow-sm animate-pulse">
              <span className="text-cyan-400/80 text-sm">Thinking…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </main>

      <footer className="border-t border-cyan-500/20 bg-[#0a0a0f]/90 backdrop-blur-md p-3 sm:p-4 pb-safe shrink-0 relative z-10">
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 sm:gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message…"
            disabled={loading || !apiKey}
            className="flex-1 min-h-[44px] sm:min-h-0 rounded-xl border border-cyan-500/30 bg-slate-900/80 text-slate-100 placeholder-slate-500 px-4 py-3 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 disabled:opacity-60 w-full"
          />
          <button
            type="submit"
            disabled={loading || !input.trim() || !apiKey}
            className="rounded-xl bg-cyan-500/30 text-cyan-300 px-5 py-3 min-h-[44px] font-medium border border-cyan-400/40 hover:bg-cyan-500/40 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 disabled:opacity-60 disabled:cursor-not-allowed touch-manipulation shrink-0"
          >
            Send
          </button>
        </form>
      </footer>
    </div>
  )
}

export default App
