import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext.js'
import { getOrder } from '../services/orders.js'
import '../Styles/App.css'

function OrderConfirmation() {
    const { id } = useParams()
    const location = useLocation()
    const { user, loading: authLoading } = useAuth()
    const [result, setResult] = useState(null)

    useEffect(() => {
        if (!user || authLoading) return undefined
        let isMounted = true
        const key = `${user.id}:${id}`

        getOrder(id)
            .then((result) => {
                if (isMounted) setResult({ key, order: result })
            })
            .catch((loadError) => {
                if (isMounted) setResult({ key, error: loadError instanceof Error ? loadError.message : 'Could not load this order.' })
            })

        return () => { isMounted = false }
    }, [id, user, authLoading])

    if (authLoading) return <main className="shop-page"><p>Checking your account…</p></main>
    if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
    const key = `${user.id}:${id}`
    if (result?.key !== key) return <main className="shop-page"><p>Loading your order…</p></main>
    const order = result.order
    const error = result.error
    if (error || !order) {
        return <main className="shop-page">
            <h1 className="heading1">Order unavailable</h1>
            <p className="shop-error" role="alert">{error || 'We could not find this order.'}</p>
            <Link className="shop-button" to="/menu">Return to the shop</Link>
        </main>
    }

    return (
        <main className="shop-page">
            <section className="confirmation-card">
                <p className="shop-eyebrow">THANK YOU FOR CHOOSING OURBLOOMS</p>
                <h1 className="heading1">Your order is in.</h1>
                <p>Thank you, {order.customer_name}. We’ve received your order details.</p>
                <p className="confirmation-number">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                <div className="confirmation-items">
                    {order.items.map((item) => (
                        <div className="summary-line" key={item.id}>
                            <span>{item.product_name} × {item.quantity}</span>
                            <span>${Number(item.line_total).toFixed(2)}</span>
                        </div>
                    ))}
                    <div className="summary-total"><span>Total</span><strong>${Number(order.total_amount).toFixed(2)}</strong></div>
                </div>
                <div className="confirmation-customer">
                    <h2 className="heading4">Order contact</h2>
                    <p>{order.customer_email} · {order.customer_phone}</p>
                    <p>{order.customer_address}, {order.customer_city} {order.customer_postal_code}</p>
                </div>
                <Link className="shop-button" to="/menu">Continue browsing</Link>
            </section>
        </main>
    )
}

export default OrderConfirmation
