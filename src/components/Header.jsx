import { Link, NavLink } from 'react-router-dom'
import { useBag } from '../store/BagContext.jsx'
export default function Header() {
  const { totals } = useBag()
  return (<><div className="announce">Free delivery on orders above ₹999</div><header className="hdr">
    <Link to="/" className="logo">Quickeee<span>.</span></Link>
    <nav className="nav" aria-label="Main"><NavLink to="/" end>Shop</NavLink><NavLink to="/coupons">Coupons</NavLink></nav>
    <Link to="/bag" className="bagbtn" aria-label={`Bag, ${totals.itemCount} items`}>Bag <b>{totals.itemCount}</b></Link>
  </header></>)
}
