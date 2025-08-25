import { Metadata } from 'next';
import CartPage from './cartPage';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `cart Page - World TradeX`,
  };
}

function Cart() {
  return <CartPage />;
}

export default Cart;
