import { supabase } from '../database/supabase.js'

const localImages = import.meta.glob('../assets/*', {
    eager: true,
    import: 'default',
})

export async function getProducts() {
    if (!supabase) {
        throw new Error('Shop is unavailable because the Supabase connection is not configured.')
    }

    const { data, error } = await supabase
        .from('products')
        .select('id, name, description, price, image_path, is_active')

    if (error) {
        const detail = error.message || error.details || error.hint || 'Unknown Supabase error.'
        throw new Error(`Could not load products from Supabase: ${detail}`)
    }

    return (data ?? [])
        .filter((product) => product.is_active !== false)
        .map((product) => ({
            ...product,
            id: product.id ?? product.product_id,
            name: product.name ?? product.product_name ?? product.title ?? 'Untitled arrangement',
            description: product.description ?? '',
            price: product.price ?? product.unit_price ?? 0,
            image_path: product.image_path ?? product.image_url ?? product.image ?? '',
        }))
}

export function getProductImage(imagePath) {
    if (!imagePath) return ''
    return localImages[`../assets/${imagePath}`] ?? imagePath
}

