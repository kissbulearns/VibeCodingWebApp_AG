"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card } from "@/components/ui/card"
import { Send, Copy, Check, Loader2, Trash2 } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

type Message = {
    role: "user" | "model"
    content: string
}

export default function ChatPage() {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState("")
    const [loading, setLoading] = useState(false)
    const scrollAreaRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async () => {
        if (!input.trim() || loading) return

        const userMessage: Message = { role: "user", content: input }
        setMessages((prev) => [...prev, userMessage])
        setInput("")
        setLoading(true)

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    history: messages.map(m => ({
                        role: m.role,
                        parts: [{ text: m.content }]
                    })),
                    message: input
                }),
            })

            if (!response.ok) {
                throw new Error("Failed to fetch response")
            }

            const data = await response.json()
            const modelMessage: Message = { role: "model", content: data.text }
            setMessages((prev) => [...prev, modelMessage])
        } catch (error) {
            console.error("Error:", error)
            setMessages((prev) => [...prev, { role: "model", content: "Sorry, I encountered an error. Please try again." }])
        } finally {
            setLoading(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    const clearHistory = () => {
        setMessages([])
    }

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] gap-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Vibe Coding Assistant</h1>
                <Button variant="outline" size="sm" onClick={clearHistory} disabled={messages.length === 0}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Clear History
                </Button>
            </div>

            <Card className="flex-1 p-4 overflow-hidden flex flex-col bg-white dark:bg-card">
                <ScrollArea className="flex-1 pr-4 h-0" ref={scrollAreaRef}>
                    <div className="space-y-4">
                        {messages.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full text-center space-y-8 mt-10">
                                <div className="space-y-2">
                                    <h2 className="text-3xl font-bold tracking-tight">Welcome to Vibe Coding!</h2>
                                    <p className="text-muted-foreground max-w-md mx-auto">
                                        Your AI-powered assistant for the Vibe Coding Challenge.
                                        Ask me to generate code for your calculator or any other idea.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl w-full text-left">
                                    <div className="p-4 rounded-lg border bg-card text-card-foreground shadow-sm">
                                        <h3 className="font-semibold mb-2">Did you know?</h3>
                                        <p className="text-sm text-muted-foreground">
                                            The first computer programmer was Ada Lovelace, who wrote an algorithm for the Analytical Engine in the mid-1800s.
                                        </p>
                                    </div>
                                    <div className="p-4 rounded-lg border bg-card text-card-foreground shadow-sm">
                                        <h3 className="font-semibold mb-2">Pro Tip</h3>
                                        <p className="text-sm text-muted-foreground">
                                            Be specific in your prompts! Instead of "make a calculator", try "create a dark-themed scientific calculator using Python Streamlit".
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"
                                    }`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-lg p-4 ${msg.role === "user"
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted"
                                        }`}
                                >
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                            code({ node, inline, className, children, ...props }: any) {
                                                const match = /language-(\w+)/.exec(className || "")
                                                const isCodeBlock = !inline && match

                                                if (isCodeBlock) {
                                                    return (
                                                        <div className="relative mt-2 mb-2 rounded-md border bg-background text-foreground" style={{ width: '100%', maxWidth: '100%' }}>
                                                            <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b">
                                                                <span className="text-xs font-medium text-muted-foreground">
                                                                    {match![1]}
                                                                </span>
                                                                <CopyButton text={String(children).replace(/\n$/, "")} />
                                                            </div>
                                                            <pre
                                                                style={{
                                                                    margin: 0,
                                                                    padding: '1rem',
                                                                    overflowX: 'auto',
                                                                    maxWidth: '100%',
                                                                    backgroundColor: 'transparent'
                                                                }}
                                                            >
                                                                <code
                                                                    className={className}
                                                                    style={{
                                                                        whiteSpace: 'pre',
                                                                        fontFamily: 'monospace',
                                                                        fontSize: '0.875rem',
                                                                        display: 'block'
                                                                    }}
                                                                >
                                                                    {children}
                                                                </code>
                                                            </pre>
                                                        </div>
                                                    )
                                                }
                                                return (
                                                    <code className="bg-muted-foreground/20 rounded px-1" {...props}>
                                                        {children}
                                                    </code>
                                                )
                                            }
                                        }}
                                    >
                                        {msg.content}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-muted rounded-lg p-4">
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </Card>

            <div className="flex gap-2">
                <Input
                    placeholder="Type your request here..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={loading}
                    className="flex-1"
                />
                <Button onClick={handleSend} disabled={loading || !input.trim()}>
                    <Send className="h-4 w-4" />
                    <span className="sr-only">Send</span>
                </Button>
            </div>
        </div>
    )
}

function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = useState(false)

    const handleCopy = async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={handleCopy}
        >
            {copied ? (
                <Check className="h-3 w-3 text-green-500" />
            ) : (
                <Copy className="h-3 w-3" />
            )}
        </Button>
    )
}
