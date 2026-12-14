// Steven Gonell
// 11/13/2026
import '../Styles/App.css'
import '../Styles/Navbar.css'

function Seasonal_Arrangements({ product, image, onAddToCart }) {
    return (
        <div className="seasonal-item">
            <h2 className="heading2 seasonal-title">{product.name}</h2>
            <p className="paragraph1 seasonal-price">${Number(product.price).toFixed(2)}/Bunch</p>
            <img className="seasonal-image" src={image} alt={product.name} />
            <p className="paragraph1 seasonal-description">{product.description}</p>
            <button className="shop-button product-add-button" type="button" onClick={() => onAddToCart(product, image)}>
                Add to cart
            </button>
        </div>
    )
}

export default Seasonal_Arrangements