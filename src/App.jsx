import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Listing from './pages/Listing.jsx'
import Bag from './pages/Bag.jsx'
import Coupons from './pages/Coupons.jsx'
import Checkout from './pages/Checkout.jsx'
import Success from './pages/Success.jsx'
export default function App() {
  return (<>
    <Header />
    <main id="main"><Routes>
      <Route path="/" element={<Listing />} /><Route path="/bag" element={<Bag />} />
      <Route path="/coupons" element={<Coupons />} /><Route path="/checkout" element={<Checkout />} />
      <Route path="/success" element={<Success />} /><Route path="*" element={<Navigate to="/" />} />
    </Routes></main>
    <Footer />
  </>)
}
