import React from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const CartDebug: React.FC = () => {
  const { cartItems, loading, error, cartCount, cartTotal, fetchCart } = useCart();
  const { user } = useAuth();

  return (
    <div className="p-8 bg-white min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Cart Debug Page</h1>

      <div className="space-y-4">
        <div className="p-4 bg-blue-50 rounded">
          <h2 className="font-bold text-lg">User Info:</h2>
          <pre>{JSON.stringify(user, null, 2)}</pre>
        </div>

        <div className="p-4 bg-green-50 rounded">
          <h2 className="font-bold text-lg">Cart State:</h2>
          <p>Loading: {loading.toString()}</p>
          <p>Error: {error || 'None'}</p>
          <p>Cart Count: {cartCount}</p>
          <p>Cart Total: ₹{cartTotal.toFixed(2)}</p>
        </div>

        <div className="p-4 bg-yellow-50 rounded">
          <h2 className="font-bold text-lg">Cart Items ({cartItems.length}):</h2>
          {cartItems.length === 0 ? (
            <p>No items in cart</p>
          ) : (
            <pre className="overflow-auto max-h-96">
              {JSON.stringify(cartItems, null, 2)}
            </pre>
          )}
        </div>

        <button
          onClick={fetchCart}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Refresh Cart
        </button>
      </div>
    </div>
  );
};

export default CartDebug;
