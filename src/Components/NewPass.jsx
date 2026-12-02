import '../Styles/App.css'
function NewPass(){
    return(
    <form>
        <div className="Signup-container">
            <div className= "Background">
                <img className="background-image" src={background} alt="background" />
            </div>
            <div className="heading1">NEW PASSWORD</div>
            <div className ="paragraph1">Enter your new password below.</div>
            <div className="Form">
                <div className="inputs">
                    <input className="new-password" type="password" placeholder="NEW PASSWORD" />
                    <input className="confirm-password" type="password" placeholder="CONFIRM PASSWORD" />
                </div>
                <button className="About-us" type="submit">SUBMIT</button>
            </div>
        </div>
    </form>
    )
}
export default NewPass
           