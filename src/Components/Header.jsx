// Steven Gonell
// 11/13/2026
import headerImage from '../assets/Header.png'
import blueFlower from '../assets/BlueFlower.png'
import useScreenSize from '../Hooks/useScreenSize'
function Header() {
    const width = useScreenSize()
    const image = width < 768 ? blueFlower : headerImage  
    return (
        <header>
            <img className="header-image" src={image} alt="Header" />
        </header>
    )
}

export default Header