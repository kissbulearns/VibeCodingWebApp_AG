import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
    try {
        const { history, message } = await req.json();

        // 1. Fetch Configuration (API Key and System Prompt)
        const { data: configData, error } = await supabaseAdmin
            .from("app_config")
            .select("key_name, key_value")
            .in("key_name", ["gemini_api_key", "system_prompt"]);

        if (error || !configData) {
            return NextResponse.json(
                { error: "Configuration error. Please contact admin." },
                { status: 500 }
            );
        }

        const apiKeyConfig = configData.find(c => c.key_name === "gemini_api_key");
        const systemPromptConfig = configData.find(c => c.key_name === "system_prompt");

        if (!apiKeyConfig?.key_value) {
            return NextResponse.json(
                { error: "API Key not configured." },
                { status: 500 }
            );
        }

        const apiKey = apiKeyConfig.key_value;
        const systemPrompt = systemPromptConfig?.key_value || "You are the Vibe Coding Assistant. Help users build simple apps.";

        // 2. Initialize Gemini
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash-lite",
            systemInstruction: systemPrompt
        });

        // 3. Prepare Chat
        // Gemini history format: { role: "user" | "model", parts: [{ text: "..." }] }
        // Our history format is already compatible or needs mapping?
        // In ChatPage we map it: role, parts: [{ text }]

        const chat = model.startChat({
            history: history || [],
        });

        // 4. Send Message
        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();

        return NextResponse.json({ text });
    } catch (error: any) {
        console.error("Gemini API Error:", error);
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
    }
}
