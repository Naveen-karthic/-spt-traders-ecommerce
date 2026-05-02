import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getCart, addToCart as addToCartAPI, updateCartQuantity, removeFromCart as removeFromCartAPI, clearCart as clearCartAPI } from '../services/cartService';
import { useAuth } from './AuthContext';

interface CartItem {
  _id: string;
  productId: {
    _id: string;
    productName: string;
    itemCode: string;
    price: number;
    image?: string;
  };
  quantity: number;
  price: number;
}

interface CartContextType {
  cartItems: CartItem[];
  loading: boolean;
  error: string | null;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity: number, price: number) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  cartTotal: number;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { token } = useAuth(); // Get auth token to react to auth changes

  const fetchCart = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCart();
      setCartItems(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch cart');
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId: string, quantity: number, price: number) => {
    setError(null);
    try {
      await addToCartAPI(productId, quantity, price);
      // Refresh cart after adding
      await fetchCart();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add to cart');
      throw err;
    }
  };

  const updateQuantity = async (cartItemId: string, quantity: number) => {
    setError(null);
    try {
      await updateCartQuantity(cartItemId, quantity);
      // Update local state optimistically
      setCartItems(items =>
        items.map(item =>
          item._id === cartItemId ? { ...item, quantity } : item
        )
      );
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update quantity');
      // Revert optimistic update on error
      await fetchCart();
      throw err;
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    setError(null);
    try {
      await removeFromCartAPI(cartItemId);
      // Update local state optimistically
      setCartItems(items => items.filter(item => item._id !== cartItemId));
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to remove from cart');
      // Revert optimistic update on error
      await fetchCart();
      throw err;
    }
  };

  const clearCart = async () => {
    setError(null);
    try {
      await clearCartAPI();
      setCartItems([]);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to clear cart');
      throw err;
    }
  };

  // Calculate totals
  const cartTotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  // Load cart when auth state changes (token changes)
  useEffect(() => {
    if (token) {
      // User is logged in, fetch their cart
      console.log('🔐 User logged in, fetching cart...');
      fetchCart();
    } else {
      // User is logged out, clear cart
      console.log('🚪 User logged out, clearing cart...');
      setCartItems([]);
      setError(null);
    }
  }, [token]); // Depend on token so it runs on login/logout

  // Debug: Log cart items
  useEffect(() => {
    console.log('Cart items updated:', cartItems);
    console.log('Cart count:', cartCount);
    console.log('Cart total:', cartTotal);
    if (error) {
      console.error('Cart error:', error);
    }
  }, [cartItems, error]);

  const value: CartContextType = {
    cartItems,
    loading,
    error,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
