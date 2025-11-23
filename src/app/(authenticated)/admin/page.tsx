"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Loader2, CheckCircle, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { useEffect } from "react"

export default function AdminPage() {
    const [apiKey, setApiKey] = useState("")
    const [systemPrompt, setSystemPrompt] = useState("")
    const [loading, setLoading] = useState(false)
    const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
    const [message, setMessage] = useState("")
    const router = useRouter()

    useEffect(() => {
        const checkAdmin = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user?.email !== "admin@vibecoding.com") {
                router.push("/chat")
            }
        }
        checkAdmin()

        // Load current system prompt
        const loadSystemPrompt = async () => {
            try {
                const response = await fetch("/api/config/system_prompt")
                if (response.ok) {
                    const data = await response.json()
                    if (data.value) {
                        setSystemPrompt(data.value)
                    }
                }
            } catch (error) {
                console.error("Failed to load system prompt:", error)
            }
        }
        loadSystemPrompt()
    }, [router])

    const handleUpdate = async (keyName: string, value: string) => {
        setLoading(true)
        setStatus("idle")

        try {
            const response = await fetch("/api/config", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ keyName, keyValue: value }),
            })

            if (!response.ok) {
                throw new Error("Failed to update configuration")
            }

            setStatus("success")
            setMessage(`${keyName === 'gemini_api_key' ? 'API Key' : 'System Prompt'} updated successfully`)
            if (keyName === 'gemini_api_key') setApiKey("")
        } catch (error) {
            setStatus("error")
            setMessage("Failed to update configuration")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex justify-center mt-10 px-4">
            <div className="w-full max-w-2xl space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>API Configuration</CardTitle>
                        <CardDescription>Update the Gemini API Key.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="apiKey">Gemini API Key</Label>
                                <Input
                                    id="apiKey"
                                    type="password"
                                    placeholder="Enter new API Key"
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                />
                            </div>
                            <Button
                                onClick={() => handleUpdate('gemini_api_key', apiKey)}
                                className="w-full"
                                disabled={loading || !apiKey}
                            >
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Update API Key"}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>System Prompt</CardTitle>
                        <CardDescription>Define the persona and instructions for the AI.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="systemPrompt">System Instruction</Label>
                                <textarea
                                    id="systemPrompt"
                                    className="flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="You are the Vibe Coding Assistant..."
                                    value={systemPrompt}
                                    onChange={(e) => setSystemPrompt(e.target.value)}
                                />
                            </div>
                            <Button
                                onClick={() => handleUpdate('system_prompt', systemPrompt)}
                                className="w-full"
                                disabled={loading || !systemPrompt}
                            >
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Update System Prompt"}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {(status === "success" || status === "error") && (
                    <div className={`flex items-center gap-2 p-4 rounded-md ${status === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                        {status === "success" ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                        <p>{message}</p>
                    </div>
                )}
            </div>
        </div>
    )
}
