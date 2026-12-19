import Img from '../components/Img.jsx'
import Steps from '../components/Steps.jsx'
import { Navigate, useNavigate } from 'react-router-dom'
import { useBag } from '../store/BagContext.jsx'
import { formatINR } from '../utils/money.js'

export default function Success() {
  const { dispatch } = useBag(), nav = useNavigate()
  let o = null
  try { o = JSON.parse(localStorage.getItem('quickeee.order')) } catch {}
  if (!o) return <Navigate to="/" replace />
  const d = (s, opt) => new Date(s).toLocaleString('en-IN', opt)
  const done = () => { dispatch({ type: 'CLEAR' }); localStorage.removeItem('quickeee.order'); nav('/') }
  const receipt = () => ['Quickeee receipt', `Order ID: ${o.id}`, `Placed on: ${d(o.at, { dateStyle: 'medium', timeStyle: 'short' })}`,
    `Payment: ${o.method}`, '', ...o.items.map((i) => `${i.name} (${i.colorName}, ${i.variant}) x${i.qty}  ${formatINR(i.price * i.qty)}`), '',
    `Amount paid: ${formatINR(o.amount)}`, `Delivering to: ${o.address}`, `Arrives by: ${d(o.eta, { dateStyle: 'full' })}`, `Delivery slot: ${o.slot}`].join('\n')
  const download = () => {
    const url = URL.createObjectURL(new Blob([receipt()], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a'); a.href = url; a.download = `receipt-${o.id}.txt`; a.click(); URL.revokeObjectURL(url)
  }
  const share = () => navigator.share({ title: `Quickeee order ${o.id}`, text: receipt() }).catch(() => {})
  return (<section className="wrap narrow">
    <svg className="tick" viewBox="0 0 52 52" role="img" aria-label="Success"><circle cx="26" cy="26" r="24" /><path d="M14 27l8 8 16-17" /></svg>
    <Steps at={2} /><h1 className="big">Order placed.</h1><p>Thanks! We're packing it now.</p>
    <dl className="box facts"><dt>Order ID</dt><dd>{o.id}</dd><dt>Amount paid</dt><dd>{formatINR(o.amount)}</dd>
      <dt>Payment</dt><dd>{o.method}</dd><dt>Placed on</dt><dd>{d(o.at, { dateStyle: 'medium', timeStyle: 'short' })}</dd>
      <dt>Arrives by</dt><dd>{d(o.eta, { dateStyle: 'full' })}</dd><dt>Delivery slot</dt><dd>{o.slot}</dd><dt>Delivering to</dt><dd>{o.address}</dd></dl>
    <h2>Items</h2>{o.items.map((i) => <div key={i.name + i.colorName + i.variant} className="line mini"><Img src={i.image} alt="" />
      <p>{i.name} · {i.colorName}, {i.variant} · Qty {i.qty}<br /><b>{formatINR(i.price * i.qty)}</b></p></div>)}
    <div className="actions"><button className="btn" onClick={done}>Continue shopping</button>
      <button className="btn ghost" onClick={download}>Download receipt</button>
      {navigator.share && <button className="btn ghost" onClick={share}>Share</button>}</div></section>)
}
