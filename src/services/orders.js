import { supabase } from '../database/supabase.js'

export async function createOrder({ customer, items }) {
    if (!supabase) {
        throw new Error('Checkout is unavailable because the Supabase connection is not configured.')
    }

    const { data, error } = await supabase.rpc('place_order', {
        p_customer_name: customer.name.trim(),
        p_customer_email: customer.email.trim().toLowerCase(),
        p_customer_phone: customer.phone.trim(),
        p_customer_address: customer.address.trim(),
        p_customer_city: customer.city.trim(),
        p_customer_postal_code: customer.postalCode.trim(),
        p_items: items.map(({ id, quantity }) => ({ product_id: id, quantity })),
    })

    if (error) throw error
    return data
}

export async function getOrder(orderId) {
    if (!supabase) {
        throw new Error('Order details are unavailable because the Supabase connection is not configured.')
    }

    const { data: order, error: orderError } = await supabase
        .from('orders')
        .select('id, created_at, status, customer_name, customer_email, customer_phone, customer_address, customer_city, customer_postal_code, total_amount')
        .eq('id', orderId)
        .single()

    if (orderError) throw orderError

    const { data: items, error: itemsError } = await supabase
        .from('order_items')
        .select('id, product_name, quantity, unit_price, line_total')
        .eq('order_id', orderId)
        .order('created_at')

    if (itemsError) throw itemsError
    return { ...order, items: items ?? [] }
}
