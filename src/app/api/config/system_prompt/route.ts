import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function GET() {
    try {
        const { data, error } = await supabaseAdmin
            .from('app_config')
            .select('key_value')
            .eq('key_name', 'system_prompt')
            .single()

        if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ value: data?.key_value || null })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
