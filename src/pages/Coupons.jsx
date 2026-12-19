import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import coupons from '../data/coupons.json'
import { useBag } from '../store/BagContext.jsx'
import { bestCoupon, checkCoupon, findCoupon, isExpired } from '../utils/coupons.js'
import { formatINR } from '../utils/money.js'

export default function Coupons() {
  const { items, totals: t, couponCode, dispatch } = useBag()
  const nav = useNavigate()
  const [code, setCode] = useState(''), [err, setErr] = useState(''), [copied, setCopied] = useState('')
  const apply = (c) => {
    if (!checkCoupon(c, t.subtotal).ok) return // never apply an expired or ineligible coupon
    dispatch({ type: 'APPLY_COUPON', code: c.code }); nav('/bag') }
  const submit = (e) => {
    e.preventDefault()
    if (!code.trim()) return setErr('Enter a coupon code')
    const c = findCoupon(coupons, code)
    if (!c) return setErr(`"${code.trim().toUpperCase()}" is not a valid code`)
    const r = checkCoupon(c, t.subtotal)
    if (!r.ok) return setErr(`${c.code}: ${r.reason}`)
    apply(c)
  }
  const rows = coupons.map((c) => ({ c, r: checkCoupon(c, t.subtotal) }))
  const avail = rows.filter((x) => x.r.ok)
  const unavail = rows.filter((x) => !x.r.ok).sort((a, b) => isExpired(a.c) - isExpired(b.c))
  const best = bestCoupon(coupons, t.subtotal)
  const copy = (c) => { navigator.clipboard?.writeText(c).catch(() => {}); setCopied(c); setTimeout(() => setCopied(''), 1500) }
  const Card = ({ c, r }) => (<article className={`cpn ${r.ok ? '' : 'off'}`}>
    {best?.code === c.code && <span className="tag">Best offer</span>}
    {isExpired(c) && <span className="tag gray">Expired</span>}
    <h3>{c.title}</h3><p>{c.description}</p>
    <p className="meta">Code <button className="code" onClick={() => copy(c.code)}>{copied === c.code ? 'Copied' : c.code}</button> · Min order {formatINR(c.minOrder)} · Expires {new Date(c.expiry).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
    <details><summary>Terms</summary><p>{c.terms}</p></details>
    {r.ok ? <button className="btn" disabled={couponCode === c.code} onClick={() => apply(c)}>{couponCode === c.code ? 'Applied' : `Apply · save ${formatINR(r.discount)}`}</button>
      : <p className="err">{r.reason}</p>}
  </article>)
  return (<section className="wrap narrow">
    <Link to="/bag" className="link">‹ Back to bag</Link><h1 className="big">Coupons</h1>
    {!items.length && <p className="note">Your bag is empty, so no coupon can unlock yet. <Link to="/">Start shopping</Link></p>}
    <form className="bar" onSubmit={submit} noValidate>
      <label className="sr" htmlFor="cc">Coupon code</label>
      <input id="cc" value={code} onChange={(e) => { setCode(e.target.value); setErr('') }} placeholder="Enter coupon code" aria-invalid={!!err} aria-describedby="cerr" />
      <button className="btn">Apply</button></form>
    <p id="cerr" className="err" role="alert">{err}</p>
    <h2>Available ({avail.length})</h2>{avail.map((x) => <Card key={x.c.code} {...x} />)}
    {!avail.length && <p>Nothing available at this bag value.</p>}
    <h2>Unavailable ({unavail.length})</h2>{unavail.map((x) => <Card key={x.c.code} {...x} />)}
  </section>)
}
