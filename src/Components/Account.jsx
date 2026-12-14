import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext.js'
import '../Styles/App.css'

function Account() {
    const { user, loading, error, logOut } = useAuth()
    const [logoutError, setLogoutError] = useState('')

    async function handleLogOut() {
        setLogoutError('')
        const { error: signOutError } = await logOut()
        if (signOutError) setLogoutError(signOutError.message)
    }

    if (loading) {
        return <div className="account-page" aria-live="polite">Loading your account…</div>
    }

    if (!user) {
        if (error) return <div className="account-page" role="alert">{error}</div>
        return <Navigate to="/login" replace state={{ from: '/account' }} />
    }

    return (
        <div className="account-page">
            <h1>My account</h1>
            <p>Welcome, {user.user_metadata?.username || user.email}!</p>
            <p className="account-email">{user.email}</p>
            <button className="About-us" type="button" onClick={handleLogOut}>Log out</button>
            {logoutError && <p role="alert">{logoutError}</p>}
            <p><Link to="/menu">Continue browsing</Link></p>
        </div>
    )
}

export default Account