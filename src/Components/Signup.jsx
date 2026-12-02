import google from '../assets/google.png'
import {useState} from 'react';
import '../Styles/App.css'
import { Link } from 'react-router-dom'
import background from '../assets/background.png'
function Signup(){
    const [username, setUserName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    return(
    <form className="signup-form">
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
                        placeholder="USERNAME" />
                    <input className="email" type="email" value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="EMAIL" />
                    <input className="password" type="password" value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="PASSWORD" />
                </div>
                <button className="About-us" type="submit">SUBMIT</button>
                <div className="paragraph1">Already have an account? <Link to="/login">Log in</Link></div>
            </div>
        </div>
    </form>
    )
}
export default Signup