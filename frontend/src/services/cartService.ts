import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

// Create axios instance with auth interceptor
const cartApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to every request
cartApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
cartApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Cart API functions
export const getCart = async () => {
  try {
    console.log('🛒 Fetching cart from API...');
    const response = await cartApi.get('/cart');
    console.log('✅ Cart API response:', response.data);
    console.log('📦 Cart items count:', response.data?.length || 0);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error fetching cart:', error);
    console.error('Error response:', error.response?.data);
    throw error;
  }
};

export const addToCart = async (productId: string, quantity: number, price: number) => {
  try {
    console.log('🛒 Adding to cart:', { productId, quantity, price });
    const response = await cartApi.post('/cart/add', {
      productId,
      quantity,
      price,
    });
    console.log('✅ Added to cart response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error adding to cart:', error);
    console.error('Error response:', error.response?.data);
    throw error;
  }
};

export const updateCartQuantity = async (cartItemId: string, quantity: number) => {
  try {
    const response = await cartApi.put(`/cart/${cartItemId}`, {
      quantity,
    });
    return response.data;
  } catch (error) {
    console.error('Error updating cart quantity:', error);
    throw error;
  }
};

export const removeFromCart = async (cartItemId: string) => {
  try {
    const response = await cartApi.delete(`/cart/${cartItemId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing from cart:', error);
    throw error;
  }
};

export const clearCart = async () => {
  try {
    const response = await cartApi.delete('/cart/clear/all');
    return response.data;
  } catch (error) {
    console.error('Error clearing cart:', error);
    throw error;
  }
};

export default cartApi;
