import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { keyName, keyValue } = body

        if (!keyName || !keyValue) {
            return NextResponse.json({ error: "Key name and value are required" }, { status: 400 })
        }

        const { error } = await supabaseAdmin
            .from('app_config')
            .upsert({ key_name: keyName, key_value: keyValue })

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
