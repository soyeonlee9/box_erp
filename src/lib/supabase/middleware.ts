import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return request.cookies.get(name)?.value
                },
                set(name: string, value: string, options: CookieOptions) {
                    request.cookies.set({
                        name,
                        value,
                        ...options,
                    })
                    supabaseResponse = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    supabaseResponse.cookies.set({
                        name,
                        value,
                        ...options,
                    })
                },
                remove(name: string, options: CookieOptions) {
                    request.cookies.set({
                        name,
                        value: '',
                        ...options,
                    })
                    supabaseResponse = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    supabaseResponse.cookies.set({
                        name,
                        value: '',
                        ...options,
                    })
                },
            },
        }
    )

    // IMPORTANT: Avoid writing any logic between createServerClient and
    // supabase.auth.getUser(). A simple mistake could make it very hard to debug
    // issues with users being randomly logged out.
    const {
        data: { user },
    } = await supabase.auth.getUser()

    // Exclude public routes and auth callback from protection
    const isAuthRoute = request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/auth/role-select')
    const isApiRoute = request.nextUrl.pathname.startsWith('/api/')

    // Protect all routes except auth routes or public assets
    if (!user && !isAuthRoute && !isApiRoute) {
        // no user, potentially respond by redirecting the user to the login page
        const url = request.nextUrl.clone()
        url.pathname = '/login'
        return NextResponse.redirect(url)
    }

    if (user && !isApiRoute) {
        // Check approval status for authenticated users
        const { data: profile } = await supabase
            .from('profiles')
            .select('approval_status')
            .eq('id', user.id)
            .single()

        const status = profile?.approval_status || 'PENDING'

        // Auto redirect authenticated users away from login page
        if (request.nextUrl.pathname.startsWith('/login')) {
            const url = request.nextUrl.clone()
            url.pathname = status === 'APPROVED' ? '/' : '/auth/role-select'
            return NextResponse.redirect(url)
        }

        // If trying to access dashboard but NOT approved, force them to role-select
        if (status !== 'APPROVED' && request.nextUrl.pathname !== '/auth/role-select') {
            const url = request.nextUrl.clone()
            url.pathname = '/auth/role-select'
            return NextResponse.redirect(url)
        }

        // If approved but trying to access role-select, force them to dashboard
        if (status === 'APPROVED' && request.nextUrl.pathname === '/auth/role-select') {
            const url = request.nextUrl.clone()
            url.pathname = '/'
            return NextResponse.redirect(url)
        }
    }

    return supabaseResponse
}
