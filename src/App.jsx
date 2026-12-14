import './Styles/App.css'
import { Routes, Route, useLocation } from 'react-router-dom'
import StartPage from './Pages/StartPage'
import Menu from './Pages/Menu'
import About from './Pages/About'
import Contact from './Pages/Contact'
import NavBar from './Components/Navbar'
import SignUp from './Pages/SignUp.jsx'
import ForgotPass from './Pages/ForgotPass.jsx'
import NewPass from './Pages/NewPass.jsx'
import EmailConfirmed from './Pages/EmailConfirmed.jsx'
import Login from './Pages/Login.jsx'
import Account from './Components/Account.jsx'
import Cart from './Components/Cart.jsx'
import Checkout from './Pages/Checkout.jsx'
import OrderConfirmation from './Pages/OrderConfirmation.jsx'
function App() {
  const { search } = useLocation()
  const emailConfirmed = new URLSearchParams(search).get('email-confirmed') === 'true'
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={emailConfirmed ? <EmailConfirmed /> : <StartPage />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element= {<Contact />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot" element={<ForgotPass />} />
        <Route path="/newpass" element={<NewPass />} />
        <Route path="/confirmed" element={<EmailConfirmed />} />
        <Route path = "/login" element={<Login />} />
        <Route path="/account" element={<Account />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
      </Routes>
    </>
  )
}

export default App
