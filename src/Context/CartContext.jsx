import { useCallback, useEffect, useMemo, useState } from 'react'
import { CartContext } from './CartContext.js'

const STORAGE_KEY = 'ourblooms-cart'

function readCart() {
    try {
        const savedCart = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
        if (!Array.isArray(savedCart)) return []
        return savedCart.filter((item) => item?.id && Number.isInteger(item.quantity) && item.quantity > 0)
    } catch {
        return []
    }
}

export function CartProvider({ children }) {
    const [items, setItems] = useState(readCart)

    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
        } catch {
            // Cart state remains usable for this visit if browser storage is unavailable.
        }
    }, [items])

    const addToCart = useCallback((product) => {
        setItems((currentItems) => {
            const existing = currentItems.find((item) => item.id === product.id)
            if (existing) {
                return currentItems.map((item) => item.id === product.id
                    ? { ...item, quantity: Math.min(item.quantity + 1, 99) }
                    : item)
            }
            return [...currentItems, {
                id: product.id,
                name: product.name,
                price: Number(product.price),
                image: product.image,
                quantity: 1,
            }]
        })
    }, [])

    const setQuantity = useCallback((productId, quantity) => {
        const nextQuantity = Number(quantity)
        if (!Number.isInteger(nextQuantity) || nextQuantity < 1 || nextQuantity > 99) return
        setItems((currentItems) => currentItems.map((item) => item.id === productId
            ? { ...item, quantity: nextQuantity }
            : item))
    }, [])

    const removeFromCart = useCallback((productId) => {
        setItems((currentItems) => currentItems.filter((item) => item.id !== productId))
    }, [])

    const clearCart = useCallback(() => setItems([]), [])

    const subtotal = useMemo(
        () => items.reduce((total, item) => total + Number(item.price) * item.quantity, 0),
        [items],
    )

    const value = useMemo(() => ({
        items,
        subtotal,
        addToCart,
        setQuantity,
        removeFromCart,
        clearCart,
    }), [items, subtotal, addToCart, setQuantity, removeFromCart, clearCart])

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

