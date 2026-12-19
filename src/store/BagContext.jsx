import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import coupons from '../data/coupons.json'
import { bagReducer, initialState } from './bagReducer.js'
import { calculateTotals } from '../utils/totals.js'
import { findCoupon, isExpired } from '../utils/coupons.js'

const KEY = 'quickeee.bag.v1'
const BagCtx = createContext(null)

function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); return { ...initialState, ...d, items: (d?.items || []).filter((i) => i.colors), lastRemoved: null } }
  catch { return initialState }
}

export function BagProvider({ children }) {
  const [state, dispatch] = useReducer(bagReducer, undefined, load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ items: state.items, couponCode: state.couponCode })) } catch {}
  }, [state.items, state.couponCode])
  const coupon0 = state.couponCode ? findCoupon(coupons, state.couponCode) : null
  const coupon = coupon0 && !isExpired(coupon0) ? coupon0 : null // an expired coupon is never active
  useEffect(() => { if (state.couponCode && !coupon) dispatch({ type: 'REMOVE_COUPON' }) }, [state.couponCode, coupon])
  const totals = useMemo(() => calculateTotals(state.items, coupon), [state.items, coupon])
  // If the bag drops below the coupon minimum, totals ignore it and expose couponError for the UI.
  const value = useMemo(() => ({ ...state, coupon, totals, dispatch }), [state, coupon, totals])
  return <BagCtx.Provider value={value}>{children}</BagCtx.Provider>
}
export const useBag = () => useContext(BagCtx)
