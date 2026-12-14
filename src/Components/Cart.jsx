import { Link } from 'react-router-dom'
import { useCart } from '../Context/CartContext.js'
import '../Styles/App.css'

function Cart() {
    const { items, subtotal, setQuantity, removeFromCart } = useCart()

    if (items.length === 0) {
        return (
            <main className="shop-page">
                <p className="shop-eyebrow">A LITTLE SOMETHING LOVELY</p>
                <h1 className="heading1">Your cart</h1>
                <p>Your cart is currently empty.</p>
                <Link className="shop-button" to="/menu">Explore arrangements</Link>
            </main>
        )
    }

    return (
        <main className="shop-page">
            <p className="shop-eyebrow">YOUR BLOOMS, YOUR WAY</p>
            <h1 className="heading1">Your cart</h1>
            <div className="cart-layout">
                <section className="cart-items" aria-label="Items in your cart">
                    {items.map((item) => (
                        <article className="cart-item" key={item.id}>
                            {item.image && <img src={item.image} alt="" />}
                            <div className="cart-item-details">
                                <h2 className="heading4">{item.name}</h2>
                                <p>${Number(item.price).toFixed(2)} / bunch</p>
                                <label className="quantity-control">
                                    Quantity
                                    <input
                                        type="number"
                                        min="1"
                                        max="99"
                                        value={item.quantity}
                                        onChange={(event) => setQuantity(item.id, event.target.value)}
                                    />
                                </label>
                            </div>
                            <div className="cart-item-actions">
                                <strong>${(Number(item.price) * item.quantity).toFixed(2)}</strong>
                                <button className="text-button" type="button" onClick={() => removeFromCart(item.id)}>
                                    Remove
                                </button>
                            </div>
                        </article>
                    ))}
                </section>
                <aside className="order-summary">
                    <h2 className="heading3">Summary</h2>
                    <div className="summary-line"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
                    <p className="checkout-note">Shipping and taxes are not calculated at this time.</p>
                    <Link className="shop-button" to="/checkout">Continue to checkout</Link>
                    <Link className="text-link" to="/menu">Continue shopping</Link>
                </aside>
            </div>
        </main>
    )
}

export default Cart