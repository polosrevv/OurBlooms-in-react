// Steven Gonell
// 12/2/26
import google from '../assets/google.png'
import {useState} from 'react';
import '../Styles/App.css'
import { Link, useNavigate } from 'react-router-dom'
import background from '../assets/background.png'
import { supabase } from '../database/supabase.js'

function Signup(){
    const [username, setUserName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [confirmPassword, setConfirmPassword] = useState('')
    const [agreed, setAgreed] = useState(false)
    const navigate = useNavigate()

    async function handleGoogleSignIn() {
        if (!supabase) {
            setMessage('Sign up is unavailable because the Supabase connection is not configured.')
            return
        }

        setMessage('')
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: { redirectTo: window.location.origin },
            })

            if (error) setMessage(error.message)
        } catch (error) {
            setMessage(error instanceof Error ? error.message : 'Could not connect with Google. Please try again.')
        }
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setMessage('')

        if (!supabase) {
            setMessage('Sign up is unavailable because the Supabase connection is not configured.')
            return
        }

        if (username.trim().length < 2) {
            setMessage('Please enter a username with at least 2 characters.')
            return
        }

        if (password !== confirmPassword) {
            setMessage('Passwords do not match.')
            return
        }

        if (!agreed) {
            setMessage('Please accept the terms and conditions.')
            return
        }

        setIsSubmitting(true)
        try {
            const normalizedEmail = email.trim().toLowerCase()
            const { data, error } = await supabase.auth.signUp({
                email: normalizedEmail,
                password,
                options: {
                    data: { username: username.trim() },
                    emailRedirectTo: `${window.location.origin}/?email-confirmed=true`,
                },
            })

            if (error) {
                setMessage(error.message)
                return
            }

            if (!data.user) {
                setMessage('Supabase did not return a new user. Check the configured Supabase project and Auth logs.')
                return
            }

            if (data.session) {
                setMessage('Account created and signed in.')
                navigate('/account')
                return
            }

            setMessage('Check your email and confirm your address to finish creating your account.')
        } catch (error) {
            setMessage(error instanceof Error ? error.message : 'Could not create your account. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return(
    <form className="signup-form" onSubmit={handleSubmit}>
        <div className= "Background">
            <img className="background-image" src={background} alt="background" />
        </div>
        <div className="Signup-container">
            <div className="heading1">SIGN UP</div>
            <div className="Sign-in-with-button">
                <button className="Sign-in-with-google" type="button" onClick={handleGoogleSignIn}>Sign in with google</button>
                <div className="google">
                    <img src={google} alt="google"></img>
                </div>
            </div>
            <div className="heading1">OR</div>
            <div className="Form">
                <div className="inputs">
                    <input className="username" type="text" value={username}
                        onChange={(event) => setUserName(event.target.value)}
                        placeholder="USERNAME" autoComplete="username" minLength={2} required />
                    <input className="email" type="email" value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="EMAIL" autoComplete="email" required />
                    <input className="password" type="password" value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="PASSWORD" autoComplete="new-password" minLength={6} required />
                    <input
                        className="password" type="password" value={confirmPassword} required
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        placeholder="CONFIRM PASSWORD" autoComplete="new-password" />
                    <label className="checkbox-label">
                    <input type="checkbox" checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                        />
                    <div className="paragraph"> I accept the terms and conditions  </div>
                    </label>
                </div>
                <button className="About-us" type="submit" disabled={isSubmitting || !agreed}>
                    {isSubmitting ? 'CREATING ACCOUNT...' : 'SUBMIT'}
                </button>
                {message && <div className="paragraph1" role="status">{message}</div>}
                <div className="paragraph1">Already have an account? <Link to="/login">Log in</Link></div>
            </div>
        </div>
    </form>
    )
}

export default Signup