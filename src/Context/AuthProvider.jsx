import { useEffect, useState } from 'react'
import { supabase } from '../database/supabase.js'
import { AuthContext } from './AuthContext.js'

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(Boolean(supabase))
    const [error, setError] = useState(supabase ? '' : 'Account services are unavailable because the Supabase connection is not configured.')

    useEffect(() => {
        let isMounted = true

        if (!supabase) return undefined

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!isMounted) return
            setUser(session?.user ?? null)
            setLoading(false)
        })

        supabase.auth.getSession()
            .then(({ data, error: sessionError }) => {
                if (!isMounted) return
                if (sessionError) setError(`Could not load your account: ${sessionError.message}`)
                setUser(data.session?.user ?? null)
                setLoading(false)
            })
            .catch((sessionError) => {
                if (!isMounted) return
                setError(`Could not load your account: ${sessionError instanceof Error ? sessionError.message : 'Please try again.'}`)
                setLoading(false)
            })

        return () => {
            isMounted = false
            subscription.unsubscribe()
        }
    }, [])

    async function logOut() {
        if (!supabase) {
            return { error: new Error('Account services are not configured.') }
        }
        return supabase.auth.signOut()
    }

    return (
        <AuthContext.Provider value={{ user, loading, error, logOut }}>
            {children}
        </AuthContext.Provider>
    )
}