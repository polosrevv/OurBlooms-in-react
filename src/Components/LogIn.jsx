import { useState } from 'react'
import '../Styles/App.css'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../database/supabase.js'


function LogIn() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const navigate = useNavigate()
    const location = useLocation()

    async function handleSubmit(event) {
        event.preventDefault() // Prevent the default form submission behavior like reloading the page
        setMessage('')

        if (!supabase) {
            setMessage('Login is unavailable because the Supabase connection is not configured.')
            return
        }

        setIsSubmitting(true)
        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: email.trim().toLowerCase(),
                password,
            })

            if (error) {
                setMessage(error.message)
                return
            }

            navigate(location.state?.from || '/account', { replace: true })
        } catch (error) {
            setMessage(error instanceof Error ? error.message : 'Could not log in. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form className="signup-form" onSubmit={handleSubmit}>
            <div className="Signup-container">
                <div className="heading1">LOGIN</div>
                <div className="Form">
                    <div className="inputs">
                        <input
                            className="email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="EMAIL"
                            required
                        />
                        <input
                            className="password"
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="PASSWORD"
                            autoComplete="current-password"
                            minLength="8"
                            required
                        />
                    </div>
                    <div className="LogLink">
                        <div className="paragraph1"><Link to="/forgot">Forgot your password?</Link></div>
                        <div className="paragraph1">Don't have an account? <Link to="/signup">Create one</Link></div>
                    </div>
                    <button className="About-us" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'LOGGING IN...' : 'LOGIN'}
                    </button>
                    {message && <div className="paragraph1" role="alert">{message}</div>}
                </div>
            </div>
        </form>
    )
}
export default LogIn



