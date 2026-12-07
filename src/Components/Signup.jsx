// Steven Gonell
// 12/2/26
import google from '../assets/google.png'
import {useState} from 'react';
import '../Styles/App.css'
import { Link } from 'react-router-dom'
import background from '../assets/background.png'
import { supabase } from '../database/supabase.js'
function Signup(){
    const [username, setUserName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        setMessage('')

        if (!supabase) {
            setMessage('There was an error with the database connection. Please try again later.')
            return
        }

        setIsSubmitting(true)
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: { username },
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

            setMessage(data.session
                ? 'Account created and signed in.'
                : 'Check your email and confirm your address to finish creating your account.')
        } catch (error) {
            if (error instanceof Error) {
                setMessage(error.message)
                return
            }
            throw error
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
                <button className="Sign-in-with-google" type="button">Sign in with google</button>
                <div className="google">
                    <img src={google} alt="google"></img>
                </div>
            </div>
            <div className="heading1">OR</div>
            <div className="Form">
                <div className="inputs">
                    <input className="username" type="text" value={username}
                        onChange={(event) => setUserName(event.target.value)}
                        placeholder="USERNAME" required />
                    <input className="email" type="email" value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="EMAIL" required />
                    <input className="password" type="password" value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="PASSWORD" minLength={6} required />
                </div>
                <button className="About-us" type="submit" disabled={isSubmitting}>
                    SUBMIT
                </button>
                {message && <div className="paragraph1" role="status">{message}</div>}
                <div className="paragraph1">Already have an account? <Link to="/login">Log in</Link></div>
            </div>
        </div>
    </form>
    )
}

export default Signup