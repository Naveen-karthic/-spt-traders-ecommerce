import React, { useState } from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const TestCartAdd: React.FC = () => {
  const { user } = useAuth();
  const { cartItems, loading, error, cartCount, cartTotal, addToCart, fetchCart } = useCart();
  const [testProductId, setTestProductId] = useState('674d7e4e1f3e123456789abc'); // Replace with actual product ID
  const [testPrice, setTestPrice] = useState(100);

  const handleAddToCart = async () => {
    if (!user) {
      alert('Please login first!');
      return;
    }

    try {
      console.log('🧪 Testing add to cart with:', { productId: testProductId, quantity: 1, price: testPrice });
      await addToCart(testProductId, 1, testPrice);
      alert('Item added! Check console and backend logs.');
      await fetchCart(); // Refresh cart
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleRefreshCart = async () => {
    try {
      console.log('🔄 Refreshing cart...');
      await fetchCart();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">🧪 Cart Test Page</h1>

        {/* User Info */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-bold mb-3">User Info</h2>
          {user ? (
            <pre className="bg-gray-100 p-4 rounded overflow-auto">
              {JSON.stringify(user, null, 2)}
            </pre>
          ) : (
            <p className="text-red-500">❌ Not logged in!</p>
          )}
        </div>

        {/* Test Add to Cart */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-bold mb-3">🛒 Test Add to Cart</h2>
          <div className="space-y-3">
            <div>
              <label className="block font-medium mb-1">Product ID:</label>
              <input
                type="text"
                value={testProductId}
                onChange={(e) => setTestProductId(e.target.value)}
                className="w-full border p-2 rounded"
                placeholder="Enter product ID"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Price:</label>
              <input
                type="number"
                value={testPrice}
                onChange={(e) => setTestPrice(Number(e.target.value))}
                className="w-full border p-2 rounded"
              />
            </div>
            <button
              onClick={handleAddToCart}
              className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
            >
              Add to Cart
            </button>
          </div>
        </div>

        {/* Cart State */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-bold mb-3">📊 Cart State</h2>
          <div className="space-y-2">
            <p><strong>Loading:</strong> {loading.toString()}</p>
            <p><strong>Error:</strong> {error || 'None'}</p>
            <p><strong>Cart Count:</strong> {cartCount}</p>
            <p><strong>Cart Total:</strong> ₹{cartTotal.toFixed(2)}</p>
            <p><strong>Cart Items Length:</strong> {cartItems.length}</p>
          </div>
          <button
            onClick={handleRefreshCart}
            className="mt-4 bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600"
          >
            🔄 Refresh Cart
          </button>
        </div>

        {/* Cart Items */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold mb-3">🛍️ Cart Items ({cartItems.length})</h2>
          {cartItems.length === 0 ? (
            <p className="text-gray-500">No items in cart</p>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item, index) => (
                <div key={item._id} className="border p-4 rounded bg-gray-50">
                  <h3 className="font-bold mb-2">Item #{index + 1}</h3>
                  <pre className="text-sm overflow-auto">
                    {JSON.stringify(item, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 p-4 rounded">
          <h3 className="font-bold mb-2">📝 How to Test:</h3>
          <ol className="list-decimal list-inside space-y-1">
            <li>Get a valid Product ID from Home page (inspect element on any product)</li>
            <li>Enter Product ID above</li>
            <li>Click "Add to Cart"</li>
            <li>Check browser console (F12) for detailed logs</li>
            <li>Check backend terminal for logs</li>
            <li>Click "Refresh Cart" to see if item appears</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default TestCartAdd;
