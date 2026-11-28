import { NextResponse, type NextRequest } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { isSupabaseConfigured } from '@/lib/env'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const tokenHash = request.nextUrl.searchParams.get('token_hash')
  const type = request.nextUrl.searchParams.get('type') as EmailOtpType | null
  const recovery = request.nextUrl.searchParams.get('flow') === 'recovery' || type === 'recovery'
  const next = request.nextUrl.searchParams.get('next')
  let location = recovery ? '/auth/reset-password?expired=1' : '/admin/login?confirmation=failed'

  if (isSupabaseConfigured() && (code || (tokenHash && type))) {
    const supabase = await createClient()
    const { error } = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : await supabase.auth.verifyOtp({ token_hash: tokenHash!, type: type! })
    if (!error) {
      location = recovery ? '/auth/reset-password?verified=1' : '/admin/login'
      if (!recovery && next && next.startsWith('/admin')) {
        location += `?${new URLSearchParams({ next })}`
      }
    }
  }

  return new NextResponse(null, { status: 303, headers: { location } })
}
