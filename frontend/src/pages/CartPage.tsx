import React, { useState, useEffect } from 'react';
import { Trash2, Plus, Minus, MapPin, Wallet, Shield, ShoppingCart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import Swal from 'sweetalert2';

interface DeliveryAddress {
  name: string;
  phone: string;
  address: string;
}

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    cartItems,
    loading,
    cartCount,
    cartTotal,
    fetchCart,
    removeFromCart,
    updateQuantity
  } = useCart();

  const [address, setAddress] = useState<DeliveryAddress>({
    name: user?.name || '',
    phone: user?.phoneNumber || '',
    address: ''
  });
  const [addressErrors, setAddressErrors] = useState<Partial<DeliveryAddress>>({});
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Load cart on mount
  useEffect(() => {
    if (user) {
      fetchCart();
      setAddress({
        name: user.name || '',
        phone: user.phoneNumber || '',
        address: ''
      });
    }
  }, [user]);

  const handleAddressChange = (field: keyof DeliveryAddress, value: string) => {
    setAddress(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (addressErrors[field]) {
      setAddressErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateAddress = (): boolean => {
    const errors: Partial<DeliveryAddress> = {};

    if (!address.name.trim()) {
      errors.name = 'Name is required';
    }
    if (!address.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^[6-9]\d{9}$/.test(address.phone.replace(/\s/g, ''))) {
      errors.phone = 'Please enter a valid 10-digit phone number';
    }
    if (!address.address.trim()) {
      errors.address = 'Address is required';
    }

    setAddressErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleUpdateQuantity = async (cartItemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      await updateQuantity(cartItemId, newQuantity);
    } catch (error) {
      console.error('Error updating quantity:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to update quantity',
      });
    }
  };

  const handleRemoveItem = async (cartItemId: string) => {
    try {
      await removeFromCart(cartItemId);
    } catch (error) {
      console.error('Error removing item:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to remove item',
      });
    }
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      Swal.fire({
        icon: 'error',
        title: 'Cart Empty',
        text: 'Your cart is empty. Add some products before checkout.',
      });
      return;
    }

    if (!user) {
      Swal.fire({
        icon: 'warning',
        title: 'Login Required',
        text: 'Please login to place your order.',
        confirmButtonText: 'Go to Login',
      }).then((result) => {
        if (result.isConfirmed) {
          navigate('/login');
        }
      });
      return;
    }

    if (!validateAddress()) {
      Swal.fire({
        icon: 'error',
        title: 'Missing Information',
        text: 'Please fill in all delivery details correctly.',
      });
      return;
    }

    setIsPlacingOrder(true);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const token = localStorage.getItem('token');

      const orderItems = cartItems.map(item => ({
        productId: item.productId._id,
        quantity: item.quantity
      }));

      const orderData = {
        customerName: address.name.trim(),
        phoneNumber: address.phone.trim(),
        customerAddress: address.address.trim(),
        items: orderItems,
        billType: 'simple',
        totalAmount: cartTotal
      };

      const response = await fetch(`${API_URL}/bills`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to place order');
      }

      // Clear cart after successful order
      const { clearCart } = await import('../services/cartService');
      await clearCart();
      await fetchCart();

      // Show success
      Swal.fire({
        icon: 'success',
        title: 'Order Placed Successfully! 🎉',
        html: `
          <div style="text-align: left; padding: 10px;">
            <div style="background: #f0fdf4; padding: 12px; border-radius: 8px; margin-bottom: 12px;">
              <p style="margin: 0; font-size: 16px; font-weight: bold; color: #166534;">
                ✓ Your order has been confirmed!
              </p>
            </div>
            <p style="margin: 8px 0;"><strong>📦 Order ID:</strong> ${data.bill?.billNumber || data.bill?._id || 'N/A'}</p>
            <p style="margin: 8px 0;"><strong>💰 Total Amount:</strong> ₹${cartTotal.toFixed(2)}</p>
            <p style="margin: 8px 0;"><strong>👤 Customer:</strong> ${address.name}</p>
            <p style="margin: 8px 0;"><strong>📞 Phone:</strong> ${address.phone}</p>
            <p style="margin: 8px 0; color: #059669; font-weight: bold;">
              ✓ Cash on Delivery (COD)
            </p>
          </div>
        `,
        timer: 4000,
        timerProgressBar: true,
        showConfirmButton: false,
      }).then(() => {
        navigate('/admin/orders');
      });
    } catch (error: any) {
      console.error('Error placing order:', error);
      Swal.fire({
        icon: 'error',
        title: 'Order Failed',
        text: error.message || 'Failed to place order. Please try again.',
      });
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // Transform cart items for display
  const displayItems = cartItems.map(item => {
    console.log('Processing cart item:', item);
    return {
      _id: item._id,
      productName: item.productId?.productName || 'Unknown Product',
      price: item.price,
      quantity: item.quantity,
      image: item.productId?.image,
      itemCode: item.productId?.itemCode,
      discount: item.productId?.discount || 0
    };
  });

  console.log('Display items:', displayItems);
  console.log('Cart items from context:', cartItems);

  if (loading) {
    return (
      <div className="bg-gray-100 min-h-screen py-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-screen py-6">
      <div className="w-full px-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Checkout</h1>
          <p className="text-sm text-gray-600">Review your order and delivery details</p>
        </div>

        {displayItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Your Cart is Empty</h2>
            <p className="text-gray-500 mb-6">Add items to your cart to proceed with checkout</p>
            <Link
              to="/"
              className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* LEFT COLUMN - Order Summary */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-lg shadow-sm">
                {/* Header */}
                <div className="p-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-800">
                    Order Summary ({cartCount} {cartCount === 1 ? 'item' : 'items'})
                  </h2>
                </div>

                {/* Cart Items */}
                <div className="divide-y divide-gray-200">
                  {displayItems.map(item => {
                    const discountedPrice = item.discount
                      ? item.price * (1 - item.discount / 100)
                      : item.price;
                    const savings = item.discount
                      ? (item.price - discountedPrice) * item.quantity
                      : 0;

                    return (
                      <div key={item._id} className="p-4">
                        <div className="flex gap-4">
                          {/* Product Image */}
                          <div className="flex-shrink-0">
                            <img
                              src={item.image || 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=200'}
                              alt={item.productName}
                              className="w-24 h-24 object-cover rounded border border-gray-200"
                            />
                          </div>

                          {/* Product Details */}
                          <div className="flex-grow">
                            <div className="flex justify-between">
                              <div className="flex-grow">
                                <h3 className="text-sm font-medium text-gray-800 mb-1">
                                  {item.productName}
                                </h3>
                                <div className="flex items-baseline gap-2 mb-2">
                                  <span className="text-lg font-semibold text-gray-900">
                                    ₹{discountedPrice.toFixed(2)}
                                  </span>
                                  {item.discount && item.discount > 0 && (
                                    <>
                                      <span className="text-sm text-gray-500 line-through">
                                        ₹{item.price}
                                      </span>
                                      <span className="text-sm font-semibold text-green-600">
                                        {item.discount}% off
                                      </span>
                                    </>
                                  )}
                                </div>
                                {savings > 0 && (
                                  <p className="text-xs text-green-600 font-medium">
                                    You saved ₹{savings.toFixed(2)} on this item
                                  </p>
                                )}
                              </div>

                              {/* Remove Button */}
                              <button
                                onClick={() => handleRemoveItem(item._id)}
                                className="text-gray-400 hover:text-red-600 transition-colors p-1"
                                title="Remove item"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>

                            {/* Quantity Controls */}
                            <div className="flex items-center gap-3 mt-3">
                              <div className="flex items-center border border-gray-300 rounded">
                                <button
                                  onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                                  className="px-3 py-1 text-gray-600 hover:bg-gray-100 border-r border-gray-300"
                                  disabled={item.quantity <= 1}
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-4 py-1 text-sm font-medium text-gray-800">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                                  className="px-3 py-1 text-gray-600 hover:bg-gray-100 border-l border-gray-300"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                              <span className="text-sm text-gray-600">
                                Subtotal: ₹{(discountedPrice * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN - Address, Price Details, Place Order */}
            <div className="space-y-4">
              {/* Delivery Address */}
              <div className="bg-white rounded-lg shadow-sm">
                <div className="p-4 border-b border-gray-200 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-gray-800">Delivery Address</h2>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={address.name}
                      onChange={(e) => handleAddressChange('name', e.target.value)}
                      placeholder="Enter your full name"
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        addressErrors.name ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {addressErrors.name && (
                      <p className="text-xs text-red-600 mt-1">{addressErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={address.phone}
                      onChange={(e) => handleAddressChange('phone', e.target.value)}
                      placeholder="10-digit mobile number"
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        addressErrors.phone ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {addressErrors.phone && (
                      <p className="text-xs text-red-600 mt-1">{addressErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address *
                    </label>
                    <textarea
                      value={address.address}
                      onChange={(e) => handleAddressChange('address', e.target.value)}
                      placeholder="House No, Street, Area, City, Pincode"
                      rows={3}
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                        addressErrors.address ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {addressErrors.address && (
                      <p className="text-xs text-red-600 mt-1">{addressErrors.address}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Price Details */}
              <div className="bg-white rounded-lg shadow-sm">
                <div className="p-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-800">Price Details</h2>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Price ({cartCount} {cartCount === 1 ? 'item' : 'items'})</span>
                    <span className="text-gray-800">₹{cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery Charges</span>
                    <span className="text-green-600 font-medium">FREE</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3 flex justify-between">
                    <span className="text-base font-semibold text-gray-800">Total Amount</span>
                    <span className="text-base font-semibold text-gray-800">₹{cartTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Place Order Button */}
              <div className="bg-white rounded-lg shadow-sm">
                <button
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder}
                  className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Wallet className="w-5 h-5" />
                  <span>{isPlacingOrder ? 'Processing...' : 'PLACE ORDER'}</span>
                </button>
                <div className="p-3 flex items-center justify-center gap-2 text-xs text-gray-600">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span>Cash on Delivery (COD)</span>
                </div>
              </div>

              {/* Safety Badge */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-3">
                <Shield className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Safe and Secure Payments</p>
                  <p className="text-xs text-blue-600">Easy returns and refunds</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
