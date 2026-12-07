import '../Styles/App.css'
import { Link } from 'react-router-dom'
import background from '../assets/background.png'

function Confirmed() {
    const confirmationFailed = new URLSearchParams(window.location.search).has('error')

    return (
        <main className="signup-form">
            <div className="Background" aria-hidden="true">
                <img className="background-image" src={background} alt="" />
            </div>
            <section className="Signup-container">
                <h1 className="heading1">
                    {confirmationFailed ? 'Confirmation link expired' : 'Email confirmed'}
                </h1>
                <p className="paragraph1">
                    {confirmationFailed
                        ? 'This confirmation link is invalid or expired. Please sign up again to get a new link.'
                        : 'Your email is confirmed. Your account is ready.'}
                </p>
                <Link className="About-us" to="/">
                    Return to home
                </Link>
            </section>
        </main>
    )
}

export default Confirmed