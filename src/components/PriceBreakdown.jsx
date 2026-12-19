import { formatINR } from '../utils/money.js'
export default function PriceBreakdown({ t, coupon, onRemoveCoupon }) {
  return (<div className="brk">
    <div><span>Total MRP</span><span>{formatINR(t.totalMRP)}</span></div>
    <div className="green"><span>Discount</span><span>−{formatINR(t.productDiscount)}</span></div>
    {t.couponValid && <div className="green"><span>Coupon {coupon.code}{onRemoveCoupon && <button className="link" onClick={onRemoveCoupon}>Remove</button>}</span><span>−{formatINR(t.couponDiscount)}</span></div>}
    <div><span>Delivery</span><span>{t.deliveryFee ? formatINR(t.deliveryFee) : 'Free'}</span></div>
    {t.addForFreeDelivery > 0 && <p className="note">Add {formatINR(t.addForFreeDelivery)} more for free delivery</p>}
    <div className="total"><span>Amount payable</span><span>{formatINR(t.payable)}</span></div>
    {t.totalSaved > 0 && <p className="save">You're saving {formatINR(t.totalSaved)}</p>}
  </div>)
}
