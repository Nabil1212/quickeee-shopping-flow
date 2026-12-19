import { useState } from 'react'
import { addWish } from '../utils/wishlist.js'
import Img from '../components/Img.jsx'
import Steps from '../components/Steps.jsx'
import { Link } from 'react-router-dom'
import { useBag } from '../store/BagContext.jsx'
import PriceBreakdown from '../components/PriceBreakdown.jsx'
import { formatINR } from '../utils/money.js'

export default function Bag() {
  const { items, coupon, totals: t, lastRemoved, dispatch } = useBag()
  const [msg, setMsg] = useState('')
  const toWishlist = (i) => { addWish(i.productId); dispatch({ type: 'REMOVE', lineId: i.lineId }); dispatch({ type: 'DISMISS' }); setMsg(`${i.name} moved to your wishlist`) }
  if (!items.length) return (<section className="wrap empty">
    <h1 className="big">Your bag is empty.</h1><p>{lastRemoved ? '' : 'Good stuff is one tap away.'}</p>
    {msg && <p className="note" role="status">{msg}</p>}
    {lastRemoved && <Undo item={lastRemoved} dispatch={dispatch} />}
    <Link className="btn" to="/">Back to shopping</Link></section>)
  return (<section className="wrap two">
    <div><Steps at={0} /><h1 className="big">Bag <small>({t.itemCount})</small></h1>
      {items.map((i) => (<article key={i.lineId} className="line">
        <Img src={i.image} alt="" />
        <div><p className="brand">{i.brand}</p><h2>{i.name}</h2>
          <label>Colour <select value={i.color} onChange={(e) => dispatch({ type: 'CHANGE_OPTION', lineId: i.lineId, color: e.target.value })}>
            {i.colors.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</select></label>
          <label>Size <select value={i.variant} onChange={(e) => dispatch({ type: 'CHANGE_OPTION', lineId: i.lineId, variant: e.target.value })}>
            {i.variants.map((v) => <option key={v}>{v}</option>)}</select></label>
          <p className="price"><b>{formatINR(i.price * i.qty)}</b> <s>{formatINR(i.mrp * i.qty)}</s></p>
          <div className="stepper" role="group" aria-label={`Quantity for ${i.name}`}>
            <button aria-label="Decrease" disabled={i.qty <= 1} onClick={() => dispatch({ type: 'SET_QTY', lineId: i.lineId, qty: i.qty - 1 })}>−</button>
            <output>{i.qty}</output>
            <button aria-label="Increase" disabled={i.qty >= 10} onClick={() => dispatch({ type: 'SET_QTY', lineId: i.lineId, qty: i.qty + 1 })}>+</button>
          </div>
          <button className="link" onClick={() => dispatch({ type: 'REMOVE', lineId: i.lineId })}>Remove</button>
          <button className="link" onClick={() => toWishlist(i)}>Move to wishlist</button>
        </div></article>))}
      {msg && <p className="note" role="status">{msg}</p>}
      {lastRemoved && <Undo item={lastRemoved} dispatch={dispatch} />}
    </div>
    <aside className="panel">
      <Link to="/coupons" className="couponrow">{coupon && t.couponValid ? <>Coupon <b>{coupon.code}</b> applied</> : 'Apply a coupon'}<span>›</span></Link>
      {coupon && !t.couponValid && <p className="err" role="alert">{coupon.code} no longer applies: {t.couponError}. <button className="link" onClick={() => dispatch({ type: 'REMOVE_COUPON' })}>Remove</button></p>}
      <PriceBreakdown t={t} coupon={coupon} onRemoveCoupon={() => dispatch({ type: 'REMOVE_COUPON' })} />
      <Link to="/checkout" className="btn full">Checkout · {formatINR(t.payable)}</Link>
    </aside></section>)
}
const Undo = ({ item, dispatch }) => (<div className="undo" role="status">Removed {item.name}.
  <button className="link" onClick={() => dispatch({ type: 'UNDO_REMOVE' })}>Undo</button>
  <button className="link" aria-label="Dismiss" onClick={() => dispatch({ type: 'DISMISS' })}>✕</button></div>)
