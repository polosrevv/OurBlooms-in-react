// Steven Gonell
//11/16/2026
// If your wondering why this one has actual code inside of it its because I was dumb as a rock during class and didn't split this into several jsx files and while I did make the repeated code in jsx, the differents div's should've been jsx files and I am aware

import { useEffect, useState } from 'react'
import SeasonalArrangements from '../Components/Seasonal_Arrangement'
import Services from '../Components/Services'
import CallToArms from '../Components/CallToArms'
import flowers from '../assets/flowers.png'
import FloralAlt from '../assets/FloralAlt.png'
import nativePlants from '../assets/nativePlants.png'
import { useCart } from '../Context/CartContext.js'
import { getProductImage, getProducts } from '../services/products.js'
import '../Styles/App.css'
import '../Styles/Navbar.css'

const ServicesData = [
  {
    name: "FLORAL INSTALLATIONS",
    description: "We create clean, contemporary designs that elevate any environment, from intimate gatherings to grand events.",
    image: FloralAlt
  },
  {
    name: "NATIVE PLANT ARRANGEMENTS",  
   description: "Our selection of locally sourced flora brings natural resilience and effortless elegance to your home.",
    image: nativePlants
  },
  {
    name: "CUSTOM FLORAL CONCEPTS",
    description: "Your vision, our blooms. We build arrangements that are both personal and exquisitely simple.",
    image: flowers
  }
];
function Menu() {
  const { addToCart } = useCart()
  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState('')
  const [cartMessage, setCartMessage] = useState('')

  useEffect(() => {
    let isMounted = true
    getProducts()
      .then((loadedProducts) => {
        if (isMounted) setProducts(loadedProducts)
      })
      .catch((error) => {
        if (isMounted) {
          const detail = error?.message || error?.details || error?.hint || String(error)
          setProductsError(`Could not load arrangements. ${detail}`)
        }
      })
      .finally(() => {
        if (isMounted) setProductsLoading(false)
      })

    return () => { isMounted = false }
  }, [])

  function handleAddToCart(product, image) {
    addToCart({ ...product, image })
    setCartMessage(`${product.name} added to your cart.`)
  }

  return (
    <div className="menu">
      <div className="menu-header">
        <h1 className="heading1">GALLERY</h1>
      </div>

      <div className="seasonal-section">
        <div className="category-header">
          <h3 className="paragraph1">SEASONAL ARRANGEMENTS</h3>
        </div>

        <div className="seasonal-arrangements">
          {productsLoading && <p className="shop-feedback">Loading arrangements…</p>}
          {productsError && <p className="shop-error" role="alert">{productsError}</p>}
          {!productsLoading && !productsError && products.length === 0 && (
            <p className="shop-feedback">No arrangements are in Supabase yet. Apply the shop migration to create and seed the products table.</p>
          )}
          {products.map((product) => {
            const image = getProductImage(product.image_path)
            return <SeasonalArrangements key={product.id} product={product} image={image} onAddToCart={handleAddToCart} />
          })}
        </div>
        {cartMessage && <p className="shop-feedback" role="status">{cartMessage}</p>}
      </div>
    <hr></hr>
      <div className="services-section">
        <div className="category-header">
          <h3 className="heading3">SERVICES</h3>
        </div>
        <div className="services">
          {ServicesData.map((service, index) => (
            <Services
              key={index}
              name={service.name}
              description={service.description}
              image={service.image}
            />
          ))}
        </div>
        </div>
      <div className="call-to-action">
        <CallToArms />
      </div>

    </div>
  )
}

export default Menu