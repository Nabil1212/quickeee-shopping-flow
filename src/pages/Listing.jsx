import { useEffect, useMemo, useState } from 'react'
import Img from '../components/Img.jsx'
import products from '../data/products.json'
import { useBag } from '../store/BagContext.jsx'
import { discountPct, formatINR } from '../utils/money.js'
import { imgFor } from '../utils/images.js'
import { getWish, saveWish } from '../utils/wishlist.js'
const cats = ['all', 'wish', ...new Set(products.map((p) => p.category))]
const sorters = { rel: null, lo: (a, b) => a.price - b.price, hi: (a, b) => b.price - a.price, disc: (a, b) => discountPct(b) - discountPct(a) }

const Swatches = ({ colors, active, onPick, large }) => (
  <div className="swatches" role="group" aria-label="Colour">
    {colors.map((c, i) => <button key={c.key} aria-label={c.name} aria-pressed={i === active} title={c.name}
      className={`sw${i === active ? ' on' : ''}${large ? ' lg' : ''}`} style={{ background: c.hex }} onClick={() => onPick(i)} />)}
  </div>)

function ProductCard({ p, wished, onWish, onAdd }) {
  const [ci, setCi] = useState(0), [alt, setAlt] = useState(false)
  const c = p.colors[ci]
  return (<article className="card">
    <div className={alt ? 'imgwrap alt' : 'imgwrap'} onClick={() => setAlt((a) => !a)}>
      <Img className="im1" src={imgFor(p.id, c.key, 1)} alt={`${p.brand} ${p.name} in ${c.name}`} loading="lazy" />
      <Img className="im2" src={imgFor(p.id, c.key, 2)} alt="" aria-hidden="true" loading="lazy" />
      <button className={wished ? 'heart on' : 'heart'} aria-pressed={wished} aria-label={`Wishlist ${p.name}`} onClick={(e) => { e.stopPropagation(); onWish(p.id) }}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" fill={wished ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" /></svg>
      </button>
    </div>
    <div className="cbody"><p className="brand">{p.brand}</p><h2>{p.name}</h2>
      <div className="swatches-row"><Swatches colors={p.colors} active={ci} onPick={setCi} /><span className="cname">{c.name}</span></div>
      <p className="price"><b>{formatINR(p.price)}</b> <s>{formatINR(p.mrp)}</s> <span className="off">{discountPct(p)}% off</span></p>
      <button className="btn full" onClick={() => onAdd(p, ci)}>Add to bag</button></div>
  </article>)
}

function Sheet({ p, ci0, onClose, onAdd }) {
  const [ci, setCi] = useState(ci0)
  const [size, setSize] = useState(p.variants.length === 1 ? p.variants[0] : '')
  return (<div className="overlay" onClick={onClose}>
    <div className="sheet" role="dialog" aria-modal="true" aria-label={`Choose options for ${p.name}`} onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="sheethead"><Img className="thumb" src={imgFor(p.id, p.colors[ci].key, 1)} alt="" />
        <div><h2>{p.name}</h2><p>{formatINR(p.price)}</p></div></div>
      <p className="lbl">Colour: <b>{p.colors[ci].name}</b></p><Swatches colors={p.colors} active={ci} onPick={setCi} large />
      <p className="lbl">{p.category === 'sneakers' ? 'UK size' : 'Size'}</p>
      <div className="chips">{p.variants.map((v, i) => <button key={v} autoFocus={i === 0} aria-pressed={size === v} className={size === v ? 'chip on' : 'chip'} onClick={() => setSize(v)}>{v}</button>)}</div>
      <button className="btn full" disabled={!size} onClick={() => onAdd(p, ci, size)}>{size ? 'Add to bag' : 'Select a size'}</button>
      <button className="link" onClick={onClose}>Cancel</button>
    </div></div>)
}

export default function Listing() {
  const { dispatch } = useBag()
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState('rel'), [cat, setCat] = useState('all'), [q, setQ] = useState('')
  const [wish, setWish] = useState(getWish), [pick, setPick] = useState(null), [toast, setToast] = useState('')
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t) }, [])
  useEffect(() => { saveWish(wish) }, [wish])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t) }, [toast])
  const toggle = (id) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]))
  const maxOff = Math.max(...products.map(discountPct))
  const list = useMemo(() => {
    const l = products.filter((p) => (cat === 'all' || (cat === 'wish' ? wish.includes(p.id) : p.category === cat)) && `${p.brand} ${p.name}`.toLowerCase().includes(q.toLowerCase()))
    return sorters[sort] ? [...l].sort(sorters[sort]) : l
  }, [sort, cat, q, wish])
  const add = (p, ci, size) => { dispatch({ type: 'ADD', product: p, color: p.colors[ci], variant: size }); setPick(null); setToast(`${p.name} (${p.colors[ci].name}, ${size}) added to bag`) }

  return (<section className="wrap listing">
    <div className="hero"><h1 className="big">Everyday essentials, delivered fast.</h1>
      <p className="sub">Tees, hoodies, denim and sneakers from four independent labels. Up to {maxOff}% off.</p>
      <a className="btn" href="#shop">Shop now</a></div>
    <ul className="trust"><li><b>Free delivery</b>On orders above ₹999</li><li><b>Secure payments</b>UPI, cards and net banking</li><li><b>Cash on delivery</b>On orders under ₹5,000</li></ul>
    <h2 id="shop" className="sec">All products <small>{list.length} items</small></h2>
    <div className="bar">
      <label className="sr" htmlFor="q">Search</label>
      <input id="q" type="search" placeholder="Search tees, sneakers, brands" value={q} onChange={(e) => setQ(e.target.value)} />
      <label className="sr" htmlFor="s">Sort</label>
      <select id="s" value={sort} onChange={(e) => setSort(e.target.value)}>
        <option value="rel">Sort: Featured</option><option value="lo">Price: low to high</option>
        <option value="hi">Price: high to low</option><option value="disc">Biggest discount</option>
      </select>
    </div>
    <div className="chips" role="group" aria-label="Category">
      {cats.map((c) => <button key={c} aria-pressed={cat === c} className={cat === c ? 'chip on' : 'chip'} onClick={() => setCat(c)}>{c === 'wish' ? `Wishlist (${wish.length})` : c}</button>)}
    </div>
    {loading ? <div className="grid">{Array.from({ length: 8 }, (_, i) => <div key={i} className="card skel" aria-hidden="true" />)}</div>
      : list.length === 0 ? <div className="empty"><h2>Nothing matches that.</h2><p>{cat === 'wish' ? 'Tap the heart on any product to save it here.' : 'Try another word or clear the filters.'}</p>
          <button className="btn" onClick={() => { setQ(''); setCat('all') }}>Clear filters</button></div>
      : <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} wished={wish.includes(p.id)} onWish={toggle} onAdd={(prod, ci) => setPick({ p: prod, ci })} />)}</div>}
    {pick && <Sheet p={pick.p} ci0={pick.ci} onClose={() => setPick(null)} onAdd={add} />}
    <div className="toast" role="status" aria-live="polite">{toast}</div>
  </section>)
}
