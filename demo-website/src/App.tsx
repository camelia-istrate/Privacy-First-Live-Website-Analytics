import { BrowserRouter, Route, Routes } from 'react-router'
import { CartProvider } from './cart/CartContext'
import StoreLayout from './layouts/StoreLayout'
import {
  CartPage,
  CheckoutPage,
  ConfirmationPage,
  HomePage,
  NotFoundPage,
  ProductDetailsPage,
  ProductsPage,
} from './pages'

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route index element={<HomePage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/:id" element={<ProductDetailsPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="confirmation" element={<ConfirmationPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </CartProvider>
    </BrowserRouter>
  )
}
