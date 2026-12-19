import useMedia from '../utils/useMedia.js'
import Steps from '../components/Steps.jsx'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useBag } from '../store/BagContext.jsx'
import PriceBreakdown from '../components/PriceBreakdown.jsx'
import { formatINR } from '../utils/money.js'
import { COD_LIMIT } from '../data/config.js'
import { BANKS, QUICK_BANKS, UPI_APPS, cardBrand, formatExpiry, groupCard, validCard, validExpiry, validUPI } from '../utils/payment.js'

const saved = [{ id: 1, name: 'Nabil', line: 'Flat 402, Sea Breeze, Linking Rd, Bandra West, Mumbai 400050', phone: '98200 00000' }]
const day = (n) => new Date(Date.now() + n * 864e5)
const SLOTS = [[1, '10 AM – 1 PM'], [1, '4 PM – 7 PM'], [2, '10 AM – 1 PM'], [2, '4 PM – 7 PM']]
const slotLabel = (i) => `${day(SLOTS[i][0]).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}, ${SLOTS[i][1]}`
const METHODS = [['upi', 'UPI'], ['card', 'Card'], ['net', 'Net banking'], ['cod', 'Cash on delivery']]

export default function Checkout() {
  const { items, coupon, totals: t, dispatch } = useBag()
  const wide = useMedia('(min-width: 768px)')
  const nav = useNavigate(), busy = useRef(false), timer = useRef(), stageTimer = useRef()
  const [addrs, setAddrs] = useState(saved), [addrId, setAddrId] = useState(1), [pickAddr, setPickAddr] = useState(false)
  const [newA, setNewA] = useState(null)
  const [slot, setSlot] = useState(0)
  const [method, setMethod] = useState(() => localStorage.getItem('quickeee.method') || 'upi')
  const [upiApp, setUpiApp] = useState(''), [upiId, setUpiId] = useState('')
  const [card, setCard] = useState({ num: '', exp: '', cvv: '', name: '' })
  const [bank, setBank] = useState('')
  const [stage, setStage] = useState('')
  const [processing, setProcessing] = useState(false), [fail, setFail] = useState('')
  useEffect(() => () => { clearTimeout(timer.current); clearTimeout(stageTimer.current) }, [])
  useEffect(() => { if (method === 'cod' && t.payable >= COD_LIMIT) setMethod('upi') }, [method, t.payable])
  if (!items.length && !processing) return <Navigate to="/bag" replace />

  const codOk = t.payable < COD_LIMIT
  const brand = cardBrand(card.num)
  const valid = { upi: upiId ? validUPI(upiId) : !!upiApp,
    card: validCard(card.num) && validExpiry(card.exp) && /^\d{3}$/.test(card.cvv) && card.name.trim().length > 1,
    net: !!bank, cod: codOk }[method]
  const label = { upi: upiId ? `UPI · ${upiId}` : `UPI · ${upiApp}`, card: `${brand} card ····${card.num.replace(/\D/g, '').slice(-4)}`,
    net: `Net banking · ${bank}`, cod: 'Cash on delivery' }[method]
  const addr = addrs.find((a) => a.id === addrId)

  const pay = () => {
    if (busy.current || !valid) return
    busy.current = true; setProcessing(true); setFail(''); setStage('Contacting your bank…')
    const wait = method === 'upi' ? 'Waiting for approval in your UPI app…' : method === 'cod' ? 'Confirming your order…' : 'Verifying with your bank…'
    stageTimer.current = setTimeout(() => setStage(wait), 1200)
    timer.current = setTimeout(() => {
      if (method === 'upi' && upiId.trim().toLowerCase() === 'fail@upi') {
        setFail('Payment failed. Your bank declined this UPI request. No money was deducted. Try again or pick another method.')
        busy.current = false; return setProcessing(false)
      }
      const order = { id: 'QK' + Date.now().toString(36).toUpperCase(), amount: t.payable, method: label, at: new Date().toISOString(),
        items: items.map(({ name, variant, colorName, qty, price, image }) => ({ name, variant, colorName, qty, price, image })), address: addr.line,
        eta: day(SLOTS[slot][0]).toISOString(), slot: slotLabel(slot) }
      localStorage.setItem('quickeee.order', JSON.stringify(order)); localStorage.setItem('quickeee.method', method)
      dispatch({ type: 'CLEAR' }) // order is placed: empty the bag and drop the coupon right away
      nav('/success', { replace: true })
    }, 3600)
  }
  const cancel = () => { clearTimeout(timer.current); clearTimeout(stageTimer.current); busy.current = false; setProcessing(false); setFail('Payment cancelled. You have not been charged.') }
  const addAddr = (e) => {
    e.preventDefault()
    if (!newA.name.trim() || !/^\d{6}$/.test(newA.pin) || newA.line.trim().length < 6) return setNewA({ ...newA, err: 'Enter name, full address and a 6-digit pincode' })
    const a = { id: Date.now(), name: newA.name, line: `${newA.line}, ${newA.pin}` }
    setAddrs([...addrs, a]); setAddrId(a.id); setNewA(null); setPickAddr(false)
  }
  const set = (k) => (e) => setCard({ ...card, [k]: e.target.value })

  return (<section className="wrap two">
    <div>
      <Link to="/bag" className="link">‹ Back to bag</Link><Steps at={1} /><h1 className="big">Checkout</h1>
      <section className="box"><h2>Deliver to</h2>
        {!pickAddr && !newA && <><p><b>{addr.name}</b><br />{addr.line}</p><button className="link" onClick={() => setPickAddr(true)}>Change</button></>}
        {pickAddr && <fieldset><legend className="sr">Choose address</legend>{addrs.map((a) => <label key={a.id} className="radio">
          <input type="radio" name="addr" checked={addrId === a.id} onChange={() => { setAddrId(a.id); setPickAddr(false) }} /> <span><b>{a.name}</b><br />{a.line}</span></label>)}
          <button className="link" onClick={() => { setNewA({ name: '', line: '', pin: '' }); setPickAddr(false) }}>+ Add new address</button></fieldset>}
        {newA && <form onSubmit={addAddr} className="form" noValidate>
          <label>Full name<input value={newA.name} onChange={(e) => setNewA({ ...newA, name: e.target.value })} /></label>
          <label>Address<input value={newA.line} onChange={(e) => setNewA({ ...newA, line: e.target.value })} /></label>
          <label>Pincode<input inputMode="numeric" maxLength={6} value={newA.pin} onChange={(e) => setNewA({ ...newA, pin: e.target.value.replace(/\D/g, '') })} /></label>
          {newA.err && <p className="err" role="alert">{newA.err}</p>}<button className="btn">Save address</button></form>}
      </section>
      <section className="box"><h2>Delivery slot</h2>
        <div className="chips" role="group" aria-label="Delivery slot">{SLOTS.map((_, i) =>
          <button key={i} aria-pressed={slot === i} className={slot === i ? 'chip on' : 'chip'} onClick={() => setSlot(i)}>{slotLabel(i)}</button>)}</div>
      </section>
      <section className="box"><h2>Pay with</h2>
        <div className="tabs" role="group" aria-label="Payment method">{METHODS.map(([k, n]) => <button key={k} aria-pressed={method === k} className={method === k ? 'chip on' : 'chip'}
          disabled={k === 'cod' && !codOk} onClick={() => { setMethod(k); setFail('') }}>{n}</button>)}</div>
        {!codOk && <p className="note">Cash on delivery is only available for orders under {formatINR(COD_LIMIT)}.</p>}
        {method === 'upi' && <div className="form"><div className="chips" role="group" aria-label="UPI apps">{UPI_APPS.map((a) =>
          <button key={a} aria-pressed={upiApp === a && !upiId} className={upiApp === a && !upiId ? 'chip on' : 'chip'} onClick={() => { setUpiApp(a); setUpiId('') }}>{a}</button>)}</div>
          <label>Or enter UPI ID<input value={upiId} onChange={(e) => { setUpiId(e.target.value); setFail('') }} placeholder="name@bank" autoComplete="off" aria-invalid={!!upiId && !validUPI(upiId)} /></label>
          {upiId && !validUPI(upiId) && <p className="err">Enter a UPI ID like name@okbank</p>}</div>}
        {method === 'card' && <div className="form"><p className="note">Demo only. Use any test number, nothing is stored.</p>
          <label>Card number {brand && <b className="brandtag">{brand}</b>}<input inputMode="numeric" autoComplete="off" value={card.num} onChange={(e) => setCard({ ...card, num: groupCard(e.target.value) })} placeholder="1234 5678 9012 3456" /></label>
          {card.num.replace(/\D/g, '').length === 16 && !brand && <p className="err">We accept Visa, Mastercard and RuPay</p>}
          <div className="row2"><label>Expiry (MM/YY)<input inputMode="numeric" value={card.exp} onChange={(e) => setCard({ ...card, exp: formatExpiry(e.target.value) })} placeholder="MM/YY" /></label>
            <label>CVV<input inputMode="numeric" type="password" maxLength={3} value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })} /></label></div>
          {card.exp.length === 5 && !validExpiry(card.exp) && <p className="err">This card has expired or the date is invalid</p>}
          <label>Name on card<input value={card.name} onChange={set('name')} autoComplete="off" /></label></div>}
        {method === 'net' && <div className="form"><div className="chips" role="group" aria-label="Popular banks">{QUICK_BANKS.map((b) =>
          <button key={b} aria-pressed={bank === b} className={bank === b ? 'chip on' : 'chip'} onClick={() => setBank(b)}>{b}</button>)}</div>
          <label>All banks<select value={bank} onChange={(e) => setBank(e.target.value)}><option value="">Select your bank</option>{BANKS.map((b) => <option key={b}>{b}</option>)}</select></label></div>}
        {method === 'cod' && codOk && <p>Pay {formatINR(t.payable)} in cash or UPI when your order arrives.</p>}
      </section>
    </div>
    <aside className="panel sticky">
      <details open={wide}><summary>Price details</summary><PriceBreakdown t={t} coupon={coupon} /></details>
      {coupon && !t.couponValid && <p className="err" role="alert">{coupon.code} is not applied: {t.couponError}. <Link to="/bag" className="link">Review bag</Link></p>}
      {fail && <p className="err" role="alert">{fail}</p>}
      <button className="btn full" disabled={!valid || processing} aria-busy={processing} onClick={pay}>
        {processing ? 'Processing payment…' : fail ? `Retry · ${formatINR(t.payable)}` : method === 'cod' ? `Place order · ${formatINR(t.payable)}` : `Pay ${formatINR(t.payable)}`}</button>
      <p className="secure">Secure checkout. This is a demo: no real payment is made.</p>
    </aside>
    {processing && <div className="overlay center" role="alertdialog" aria-modal="true" aria-label="Payment in progress">
      <div className="sheet pay"><div className="spin" aria-hidden="true" /><h2 aria-live="polite">{stage}</h2>
        <p>Amount {formatINR(t.payable)}. Please don't close or refresh this page.</p>
        <button className="link" autoFocus onClick={cancel}>Cancel payment</button></div></div>}
  </section>)
}
