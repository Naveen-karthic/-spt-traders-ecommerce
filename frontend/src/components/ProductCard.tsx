import React from 'react';
import { ShoppingCart, Plus, Minus, Tag, Heart, Star, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

interface ProductCardProps {
  _id?: string;
  name: string;
  itemCode: string;
  price: number;
  oldPrice?: number;
  discount?: number;
  image: string;
  manufactureDate?: string;
  expiryDate?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ _id, name, itemCode, price, oldPrice, discount, image, manufactureDate, expiryDate }) => {
  const [quantity, setQuantity] = React.useState(0);
  const [isLiked, setIsLiked] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);
  const [currentImage, setCurrentImage] = React.useState(image);
  const { addToCart: addToCartContext } = useCart(); // Use CartContext
  const { isAuthenticated } = useAuth(); // Check if user is logged in

  // Add to cart function using CartContext (backend API)
  const addToCart = async (qty: number) => {
    if (qty === 0) return;
    if (!_id) {
      showNotification('Error: Invalid product');
      return;
    }

    // Check if user is logged in
    if (!isAuthenticated) {
      showNotification('Please login to add items to cart');
      return;
    }

    console.log('Adding to cart via API:', { _id, name, itemCode, price, quantity: qty });

    try {
      // Calculate the price after discount
      const finalPrice = discount && discount > 0
        ? Math.round(price * (1 - discount / 100))
        : price;

      // Use CartContext's addToCart which calls the backend API
      await addToCartContext(_id, qty, finalPrice);

      // Show success notification
      showNotification(`Added ${qty} ${name} to cart!`);

      // Reset quantity after adding
      setQuantity(0);
    } catch (error: any) {
      console.error('Error adding to cart:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to add to cart';
      showNotification(errorMessage);
    }
  };

  const showNotification = (message: string) => {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in';
    notification.textContent = message;
    document.body.appendChild(notification);

    // Remove after 2 seconds
    setTimeout(() => {
      notification.remove();
    }, 2000);
  };

  // Helper function to format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  // Check if product is expiring soon (within 30 days)
  const isExpiringSoon = expiryDate => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry >= 0;
  };

  // Check if product is expired
  const isExpired = expiryDate => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    return expiry < today;
  };

  const formattedManufactureDate = formatDate(manufactureDate);
  const formattedExpiryDate = formatDate(expiryDate);
  const expiringSoon = isExpiringSoon(expiryDate);
  const expired = isExpired(expiryDate);

  const handleAdd = () => {
    console.log('handleAdd called for product:', name);
    setQuantity(1);
  };

  const handleIncrement = () => {
    console.log('handleIncrement called, current quantity:', quantity);
    setQuantity(quantity + 1);
  };

  const handleDecrement = () => {
    console.log('handleDecrement called, current quantity:', quantity);
    const newQty = Math.max(0, quantity - 1);
    if (newQty === 0 && quantity > 0) {
      // Add to cart when going from 1 to 0
      console.log('Adding to cart from decrement');
      addToCart(quantity);
    } else {
      setQuantity(newQty);
    }
  };

  const handleAddToCart = () => {
    console.log('handleAddToCart called, quantity:', quantity);
    if (quantity > 0) {
      addToCart(quantity);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="premium-card group relative flex flex-col h-full"
    >
      {/* Image Section */}
      <div className="relative aspect-square overflow-hidden rounded-t-lg bg-gradient-to-br from-gray-100 to-gray-200">
        {imageError ? (
          // Fallback UI when image fails to load
          <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center">
            <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center mb-2">
              <span className="text-xl">📦</span>
            </div>
            <p className="text-xs font-bold text-gray-700 line-clamp-2">{name}</p>
            <p className="text-[10px] text-gray-500 mt-0.5">{itemCode}</p>
          </div>
        ) : (
          <img
            src={currentImage}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            onError={() => {
              if (!imageError) {
                setImageError(true);
              }
            }}
          />
        )}

        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <button
          onClick={() => setIsLiked(!isLiked)}
          className="absolute top-2 right-2 p-1.5 glass-premium rounded-lg shadow-lg transition-transform hover:scale-110 active:scale-90 z-20"
        >
          <Heart className={`w-3 h-3 ${isLiked ? 'fill-red-500 text-red-500' : 'text-primary'}`} />
        </button>

        {discount && (
          <div className="absolute top-2 left-2 bg-green-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-lg shadow-green-500/30 flex items-center space-x-0.5 uppercase tracking-wider">
            <Sparkles className="w-2 h-2" />
            <span>{discount}% OFF</span>
          </div>
        )}

        <div className="absolute bottom-2 left-2 glass-premium px-1.5 py-0.5 rounded-full flex items-center space-x-0.5 shadow-lg">
          <Star className="w-2 h-2 text-warning fill-warning" />
          <span className="text-[8px] font-bold">4.8</span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-3 flex flex-col flex-grow space-y-2">
        <div className="space-y-0.5">
          <p className="text-[8px] font-bold text-accent uppercase tracking-[0.15em]">{itemCode}</p>
          <h3 className="text-sm font-black text-primary leading-tight line-clamp-2">{name}</h3>

          {/* Date Information - Flipkart Style */}
          {(formattedManufactureDate || formattedExpiryDate) && (
            <div className="mt-2 space-y-1">
              {formattedManufactureDate && (
                <div className="flex items-center text-[8px] text-text-muted">
                  <span className="font-medium">Mfg:</span>
                  <span className="ml-1">{formattedManufactureDate}</span>
                </div>
              )}
              {formattedExpiryDate && (
                <div className={`flex items-center text-[8px] ${expired ? 'text-red-600 font-semibold' : expiringSoon ? 'text-orange-500 font-semibold' : 'text-text-muted'}`}>
                  <span className="font-medium">Exp:</span>
                  <span className="ml-1">{formattedExpiryDate}</span>
                  {expired && (
                    <span className="ml-1 px-1 bg-red-100 text-red-600 rounded text-[7px] uppercase">Expired</span>
                  )}
                  {expiringSoon && !expired && (
                    <span className="ml-1 px-1 bg-orange-100 text-orange-600 rounded text-[7px] uppercase">Expiring Soon</span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-auto">
          <div className="flex flex-col">
            <span className="text-lg font-black text-primary leading-none">₹{price}</span>
            {oldPrice && (
              <span className="text-[10px] text-text-muted line-through font-medium mt-0.5">₹{oldPrice}</span>
            )}
          </div>

          <div className="relative h-8 w-28">
            <AnimatePresence mode="wait">
              {quantity === 0 ? (
                <motion.button
                  key="add-btn"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={handleAdd}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full h-full glass-premium rounded-lg flex items-center justify-center space-x-1 text-primary hover:bg-accent hover:text-white hover:border-accent transition-all duration-300 font-bold shadow-lg text-xs"
                >
                  <Plus className="w-3 h-3" />
                  <span className="text-[10px]">Add</span>
                </motion.button>
              ) : (
                <motion.div
                  key="quantity-box"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center justify-between w-full h-full gap-0.5"
                >
                  <button
                    onClick={handleDecrement}
                    className="w-7 h-full bg-accent text-white hover:bg-accent-light rounded-lg transition-colors flex items-center justify-center font-bold"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-primary font-black text-xs w-6 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    className="w-7 h-full bg-accent text-white hover:bg-accent-light rounded-lg transition-colors flex items-center justify-center font-bold"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    onClick={handleAddToCart}
                    className="w-10 h-full bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors flex items-center justify-center font-bold text-[9px]"
                  >
                    Add
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
