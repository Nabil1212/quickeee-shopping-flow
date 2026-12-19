import { imgFor } from '../utils/images.js'
export const lineId = (productId, color, variant) => `${productId}__${color}__${variant}`
export const initialState = { items: [], couponCode: null, lastRemoved: null }
const cap = (n) => Math.max(1, Math.min(10, n))

export function bagReducer(state, a) {
  switch (a.type) {
    case 'ADD': {
      const { product: p, color, variant } = a
      const id = lineId(p.id, color.key, variant)
      const found = state.items.find((i) => i.lineId === id)
      const items = found
        ? state.items.map((i) => (i.lineId === id ? { ...i, qty: cap(i.qty + 1) } : i))
        : [...state.items, { lineId: id, productId: p.id, color: color.key, colorName: color.name, variant, qty: 1,
            name: p.name, brand: p.brand, image: imgFor(p.id, color.key, 1), price: p.price, mrp: p.mrp,
            variants: p.variants, colors: p.colors }]
      return { ...state, items }
    }
    case 'SET_QTY':
      return { ...state, items: state.items.map((i) => i.lineId === a.lineId ? { ...i, qty: cap(a.qty) } : i) }
    case 'REMOVE': {
      const removed = state.items.find((i) => i.lineId === a.lineId)
      return { ...state, items: state.items.filter((i) => i.lineId !== a.lineId), lastRemoved: removed ?? null }
    }
    case 'UNDO_REMOVE':
      return state.lastRemoved ? { ...state, items: [...state.items, state.lastRemoved], lastRemoved: null } : state
    case 'CHANGE_OPTION': { // change colour and/or size; merges into an existing line if that combination is already in the bag
      const cur = state.items.find((i) => i.lineId === a.lineId)
      if (!cur) return state
      const color = a.color ?? cur.color, variant = a.variant ?? cur.variant
      if (color === cur.color && variant === cur.variant) return state
      const newId = lineId(cur.productId, color, variant)
      const twin = state.items.find((i) => i.lineId === newId)
      const rest = state.items.filter((i) => i.lineId !== a.lineId && i.lineId !== newId)
      const c = cur.colors.find((x) => x.key === color)
      const merged = twin ? { ...twin, qty: cap(twin.qty + cur.qty) }
        : { ...cur, lineId: newId, color, colorName: c.name, variant, image: imgFor(cur.productId, color, 1) }
      return { ...state, items: [...rest, merged] }
    }
    case 'APPLY_COUPON': return { ...state, couponCode: a.code }
    case 'REMOVE_COUPON': return { ...state, couponCode: null }
    case 'DISMISS': return { ...state, lastRemoved: null }
    case 'CLEAR': return { ...initialState }
    default: return state
  }
}
