'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Moon, Sun, Send, BookOpen } from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'bot'
  content: string
  timestamp: Date
  metadata?: {
    processing_time?: string
    confidence?: number
    sources_used?: string[]
    knowledge_base_used?: boolean
    response_type?: string
  }
}

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [theme, setTheme] = useState('dark')
  const [showMetadata, setShowMetadata] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          agent_id: '68fddc19a39d463331e03aa0',
        }),
      })

      const data = await response.json()

      if (data.success) {
        const responseContent =
          typeof data.response === 'string'
            ? data.response
            : data.response?.response ?? 'Unable to process your question.'

        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'bot',
          content: responseContent,
          timestamp: new Date(),
          metadata: {
            processing_time: data.response?.metadata?.processing_time,
            confidence: data.response?.confidence,
            sources_used: data.response?.sources_used,
            knowledge_base_used: data.response?.metadata?.knowledge_base_used,
            response_type: data.response?.metadata?.response_type,
          },
        }

        setMessages((prev) => [...prev, botMessage])
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'bot',
          content: 'Sorry, I encountered an error processing your question. Please try again.',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      }
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: 'Connection error. Please check your internet and try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const isDark = theme === 'dark'
  const bgClass = isDark
    ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950'
    : 'bg-gradient-to-br from-slate-50 via-white to-slate-100'
  const cardBgClass = isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
  const textClass = isDark ? 'text-slate-100' : 'text-slate-900'
  const mutedTextClass = isDark ? 'text-slate-400' : 'text-slate-600'

  return (
    <div className={`${bgClass} min-h-screen flex flex-col transition-colors duration-300`}>
      {/* Header */}
      <header
        className={`${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white/50 border-slate-200'} border-b backdrop-blur-sm sticky top-0 z-50`}
      >
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-teal-600/20">
              <BookOpen className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <h1 className={`font-bold text-lg ${textClass}`}>Shreyas Kapale</h1>
              <p className={`text-xs ${mutedTextClass}`}>Knowledge Assistant</p>
            </div>
          </div>
          <button
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-200 hover:bg-slate-300'}`}
            aria-label="Toggle theme"
          >
            {isDark ? (
              <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
              <Moon className="w-5 h-5 text-slate-700" />
            )}
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <ScrollArea className="flex-1 overflow-hidden">
        <div className="max-w-4xl mx-auto w-full px-4 py-8">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center py-20">
              <div className="text-center">
                <div className="mb-6">
                  <div className="inline-flex p-4 rounded-full bg-teal-600/10">
                    <BookOpen className="w-12 h-12 text-teal-600" />
                  </div>
                </div>
                <h2 className={`text-2xl font-bold mb-2 ${textClass}`}>Welcome!</h2>
                <p className={`${mutedTextClass} mb-6 max-w-sm`}>
                  Ask me anything about Shreyas Kapale and I'll help you find the information you need.
                </p>
                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-sm`}>
                  {[
                    'Who is Shreyas Kapale?',
                    'What are the expertise areas?',
                    'How can I contact?',
                    'What projects are showcased?',
                  ].map((suggestion, i) => (
                    <button
                      key={i}
                      onClick={() => setInput(suggestion)}
                      className={`p-3 rounded-lg text-sm font-medium transition-all ${isDark ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'}`}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-lg ${msg.type === 'user' ? 'bg-teal-600 text-white rounded-2xl rounded-tr-sm' : `${cardBgClass} border ${mutedTextClass} rounded-2xl rounded-tl-sm`} p-4 shadow-md transition-all`}
                  >
                    <p className={`text-sm ${msg.type === 'user' ? 'text-white' : textClass}`}>
                      {msg.content}
                    </p>
                    <p
                      className={`text-xs mt-2 ${msg.type === 'user' ? 'text-teal-100' : mutedTextClass}`}
                    >
                      {msg.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    {msg.metadata && msg.type === 'bot' && (
                      <button
                        onClick={() =>
                          setShowMetadata(showMetadata === msg.id ? null : msg.id)
                        }
                        className={`text-xs mt-2 ${msg.type === 'user' ? 'text-teal-100' : 'text-teal-600'} underline hover:opacity-80`}
                      >
                        {showMetadata === msg.id ? 'Hide' : 'Show'} details
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div
                    className={`${cardBgClass} border ${mutedTextClass} rounded-2xl rounded-tl-sm p-4 shadow-md`}
                  >
                    <div className="flex gap-2 items-center">
                      <div className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <div
                            key={i}
                            className="w-2 h-2 bg-teal-600 rounded-full animate-bounce"
                            style={{ animationDelay: `${i * 0.1}s` }}
                          />
                        ))}
                      </div>
                      <span className={`text-xs ${mutedTextClass}`}>Processing...</span>
                    </div>
                  </div>
                </div>
              )}

              {showMetadata && (
                <div className="flex justify-start">
                  <Card
                    className={`max-w-lg ${cardBgClass} border p-3 text-xs ${mutedTextClass}`}
                  >
                    {messages
                      .find((m) => m.id === showMetadata)
                      ?.metadata && (
                      <>
                        <p className="font-semibold mb-2">Response Details</p>
                        {messages.find((m) => m.id === showMetadata)?.metadata
                          ?.processing_time && (
                          <p>
                            Time: {messages.find((m) => m.id === showMetadata)?.metadata?.processing_time}
                          </p>
                        )}
                        {messages.find((m) => m.id === showMetadata)?.metadata
                          ?.confidence && (
                          <p>
                            Confidence:{' '}
                            {(
                              messages.find((m) => m.id === showMetadata)?.metadata
                                ?.confidence ?? 0
                            ).toFixed(2)}
                          </p>
                        )}
                        {messages.find((m) => m.id === showMetadata)?.metadata
                          ?.sources_used &&
                          messages.find((m) => m.id === showMetadata)?.metadata?.sources_used
                            ?.length! > 0 && (
                            <div>
                              <p className="font-semibold mt-2">Sources:</p>
                              <ul className="list-disc list-inside">
                                {messages
                                  .find((m) => m.id === showMetadata)
                                  ?.metadata?.sources_used?.map((source, i) => (
                                    <li key={i}>{source}</li>
                                  ))}
                              </ul>
                            </div>
                          )}
                        {messages.find((m) => m.id === showMetadata)?.metadata
                          ?.response_type && (
                          <p>
                            Type:{' '}
                            {messages.find((m) => m.id === showMetadata)?.metadata?.response_type}
                          </p>
                        )}
                      </>
                    )}
                  </Card>
                </div>
              )}

              <div ref={scrollRef} />
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div
        className={`${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white/50 border-slate-200'} border-t backdrop-blur-sm`}
      >
        <div className="max-w-4xl mx-auto w-full px-4 py-4">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything about Shreyas Kapale..."
              disabled={loading}
              className={`flex-1 ${isDark ? 'bg-slate-700 border-slate-600 text-white placeholder:text-slate-500' : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-500'} rounded-full py-6 px-5 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent transition-all`}
            />
            <Button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-full px-6 py-3 h-auto transition-all shadow-lg hover:shadow-teal-600/50"
            >
              <Send className="w-5 h-5" />
            </Button>
          </form>
          <p className={`text-xs mt-3 text-center ${mutedTextClass}`}>
            Powered by Shreyas Kapale's knowledge base
          </p>
        </div>
      </div>
    </div>
  )
}
