import { useState, type FormEvent } from 'react'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export function CoachScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "I'm your coach. Once I'm connected to your training data I can answer questions, adjust your programme, and propose goals. Say something to get started.",
    },
  ])
  const [draft, setDraft] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!draft.trim()) return
    setMessages((prev) => [...prev, { role: 'user', content: draft }])
    setDraft('')
  }

  return (
    <div className="flex h-dvh flex-col pb-20">
      <header className="border-b border-border p-4">
        <h1 className="font-display text-lg font-semibold">AI Coach</h1>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex flex-col gap-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={
                m.role === 'user'
                  ? 'ml-auto max-w-[85%] rounded-md bg-accent px-4 py-2 text-bg'
                  : 'mr-auto max-w-[85%] rounded-md bg-surface px-4 py-2 text-text-primary'
              }
            >
              {m.content}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="border-t border-border p-3">
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask your coach…"
            className="h-touch-sm flex-1 rounded-md border border-border bg-surface px-4 text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            className="h-touch-sm rounded-md bg-accent px-5 font-medium text-bg"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  )
}
