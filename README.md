**Live:** https://quickeee-shopping-flow-seven.vercel.app/
# Quickeee: five screens before "order placed"
A mocked shopping flow: Listing → Bag → Coupons → Checkout → Success. Minimal fashion store.

## Run
```
npm install
npm run dev      # http://localhost:5173
npm test         # totals and coupon rule tests
npm run build
```
## Stack
React 18 + Vite, React Router, plain CSS. State: `useReducer` + Context, persisted to `localStorage`. No backend; data in `src/data/*.json`.

## Structure
`pages/` screens · `components/` shared UI · `store/` reducer + provider · `utils/` money, coupons, totals, payment validation · `data/` JSON + config.

## Business rules
- Money is stored as integer rupees and shown with `Intl.NumberFormat('en-IN')`.
- `calculateTotals()` is the only place totals are computed; every screen reads it.
- Delivery: free when subtotal after product discount (before coupon) is **above ₹999**, else ₹49.
- Coupons: one at a time; flat or percent with cap; expiry and minimum order checked. If the bag drops below the minimum, the coupon stops counting and the Bag explains why.
- COD only when payable is under ₹5,000. Test failure path: UPI ID `fail@upi`.
- Cards are never stored; only a masked label goes into the mock order.

## Trade-offs / next
Built: all must-haves plus search, wishlist, undo after remove, copy coupon code, coupon terms, failure path (`fail@upi`), remembered payment method, receipt download/share, colour selection, hover image, move-to-wishlist, delivery slots.
Skipped: saved cards, image swipe. Product art is generated SVG (3 colours x 2 views per product). Drop real photos at `public/img/<id>-<colour>-<1|2>.jpg` (e.g. `p01-black-1.jpg`) and they are used automatically.
With more time: a Playwright end-to-end test of the whole flow and the skipped items above.
