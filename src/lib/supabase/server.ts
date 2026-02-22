import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
    const cookieStore = await cookies()

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string): Promise<string | undefined> {
                    return Promise.resolve(cookieStore.get(name)?.value)
                },
                set(name: string, value: string, options: CookieOptions): Promise<void> {
                    try {
                        cookieStore.set({ name, value, ...options })
                        return Promise.resolve()
                    } catch (error) {
                        // The `set` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                        return Promise.resolve()
                    }
                },
                remove(name: string, options: CookieOptions): Promise<void> {
                    try {
                        cookieStore.set({ name, value: '', ...options })
                        return Promise.resolve()
                    } catch (error) {
                        // The `delete ` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                        return Promise.resolve()
                    }
                },
            },
        }
    )
}
