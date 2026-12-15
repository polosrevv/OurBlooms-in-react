import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext.js'
import { useCart } from '../Context/CartContext.js'
import { createOrder } from '../services/orders.js'
import '../Styles/App.css'

function Checkout() {
    const { user, loading: authLoading } = useAuth()
    const { items, subtotal, clearCart } = useCart()
    const navigate = useNavigate()
    const [customer, setCustomer] = useState({
        name: user?.user_metadata?.username ?? '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
    })
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    if (authLoading) return <main className="shop-page"><p>Checking your account…</p></main>
    if (!user) return <Navigate to="/login" replace state={{ from: '/checkout' }} />

    function updateCustomer(event) {
        setCustomer((current) => ({ ...current, [event.target.name]: event.target.value }))
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setMessage('')
        setIsSubmitting(true)
        try {
            const orderId = await createOrder({
                customer: {
                    ...customer,
                    name: customer.name || user.user_metadata?.username || '',
                    email: user.email ?? '',
                },
                items,
            })
            clearCart()
            navigate(`/order-confirmation/${orderId}`, { replace: true })
        } catch (error) {
            setMessage(error instanceof Error ? error.message : 'Could not place your order. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    if (items.length === 0) {
        return (
            <main className="shop-page">
                <h1 className="heading1">Checkout</h1>
                <p>Your cart is empty.</p>
                <Link className="shop-button" to="/menu">Browse arrangements</Link>
            </main>
        )
    }

    return (
        <main className="shop-page">
            <p className="shop-eyebrow">A FEW DETAILS BEFORE WE BEGIN</p>
            <h1 className="heading1">Checkout</h1>
            <div className="checkout-layout">
                <form className="checkout-form" onSubmit={handleSubmit}>
                    <h2 className="heading3">Your information</h2>
                    <div>
                        <label htmlFor="name">Full name</label>
                        <input id="name" name="name" autoComplete="name" value={customer.name || user.user_metadata?.username || ''} onChange={updateCustomer} required />
                    </div>
                    <div>
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" value={user.email ?? ''} autoComplete="email" readOnly />
                    </div>
                    <div>
                        <label htmlFor="phone">Phone</label>
                        <input id="phone" name="phone" type="tel" autoComplete="tel" value={customer.phone} onChange={updateCustomer} required />
                    </div>
                    <div>
                        <label htmlFor="address">Street address</label>
                        <input id="address"  name="address" autoComplete="street-address" value={customer.address} onChange={updateCustomer} required />
                    </div>
                    <div className="checkout-address-row">
                        <div>
                            <label htmlFor="city">City</label>
                            <input id="city" name="city" autoComplete="address-level2" value={customer.city} onChange={updateCustomer} required />
                        </div>
                        <div>
                            <label htmlFor="postalCode">Postal code</label>
                            <input id="postalCode" name="postalCode" autoComplete="postal-code" value={customer.postalCode} onChange={updateCustomer} required />
                        </div>
                    </div>
                    {message && <p className="shop-error" role="alert">{message}</p>}
                    <button className="shop-button" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'PLACING ORDER…' : 'PLACE ORDER'}
                    </button>
                    <p className="checkout-note">This demo records your order only; no payment is collected.</p>
                </form>
                <div className="order-summary">
                    <h2 className="heading3">Order summary</h2>
                    {items.map((item) => (
                        <div className="summary-line" key={item.id}>
                            <span>{item.name} × {item.quantity}</span>
                            <span>${(Number(item.price) * item.quantity).toFixed(2)}</span>
                        </div>
                    ))}
                    <div className="summary-total"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
                </div>
            </div>
        </main>
    )
}

export default Checkout
