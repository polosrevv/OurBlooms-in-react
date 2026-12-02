import '../Styles/App.css'
import background from '../assets/background.png'
function ForgotPassword(){
    return(
    <form className="signup-form">
        <div className= "Background">
`                <img className="background-image" src={background} alt="background" />
            </div>
        <div className="Signup-container">
            <div className="heading1">FORGOT PASSWORD</div>
            <div className ="paragraph1">Enter your email address below and we will send you a link to reset your password.</div>
            <div className="Form">
                <div className="inputs">
                    <input className="email" type="email" placeholder="EMAIL" />
                </div>
                <button className="About-us" type="submit">SUBMIT</button>
            </div>
        </div>
    </form>
    )
}
export default ForgotPassword
           