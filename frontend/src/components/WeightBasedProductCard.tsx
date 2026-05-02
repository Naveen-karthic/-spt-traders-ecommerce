import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus, Heart, Star, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import WeightSelector, { WeightOption } from './WeightSelector';

interface WeightBasedProductCardProps {
  _id?: string;
  name: string;
  itemCode: string;
  basePrice: number;
  discount?: number;
  image: string;
  weightOptions?: WeightOption[]; // e.g., [{ weight: "1kg", price: 100 }, { weight: "2kg", price: 180, originalPrice: 200, isBestValue: false }, { weight: "3kg", price: 250, originalPrice: 300, isBestValue: true }]
  type?: 'unit' | 'weight'; // 'weight' for products with weight-based pricing
}

const WeightBasedProductCard: React.FC<WeightBasedProductCardProps> = ({
  _id,
  name,
  itemCode,
  basePrice,
  discount,
  image,
  weightOptions,
  type = 'unit'
}) => {
  const [quantity, setQuantity] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [selectedWeight, setSelectedWeight] = useState<WeightOption | null>(
    type === 'weight' && weightOptions && weightOptions.length > 0 ? weightOptions[0] : null
  );

  // Calculate current price based on selected weight
  const currentPrice = selectedWeight ? selectedWeight.price : basePrice;
  const currentOriginalPrice = selectedWeight?.originalPrice;
  const currentDiscount = currentOriginalPrice
    ? Math.round(((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100)
    : discount;

  // Add to cart function
  const addToCart = (qty: number) => {
    if (qty === 0) return;

    try {
      const cartData = localStorage.getItem('cart');
      const cart: any[] = cartData ? JSON.parse(cartData) : [];

      // Create unique cart item ID based on product ID and selected weight
      const cartItemId = selectedWeight
        ? `${_id}-${selectedWeight.weight}`
        : _id || `temp-${Date.now()}`;

      // Check if product with same weight already exists
      const existingItemIndex = cart.findIndex(
        item => item.cartItemId === cartItemId || (item._id === _id && item.selectedWeight === selectedWeight?.weight)
      );

      const cartItem = {
        _id: _id || `temp-${Date.now()}`,
        cartItemId, // Unique ID for cart items with different weights
        productName: name,
        itemCode: itemCode,
        price: currentPrice,
        originalPrice: currentOriginalPrice,
        discount: currentDiscount || 0,
        quantity: qty,
        selectedWeight: selectedWeight?.weight || null,
        image: image
      };

      if (existingItemIndex > -1) {
        cart[existingItemIndex].quantity += qty;
      } else {
        cart.push(cartItem);
      }

      localStorage.setItem('cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('cartUpdated'));

      showNotification(
        `Added ${qty} ${name}${selectedWeight ? ` (${selectedWeight.weight})` : ''} to cart!`
      );

      setQuantity(0);
    } catch (error) {
      console.error('Error adding to cart:', error);
      showNotification('Error adding to cart. Please try again.');
    }
  };

  const showNotification = (message: string) => {
    const notification = document.createElement('div');
    notification.className = 'fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 2000);
  };

  const handleAdd = () => {
    setQuantity(1);
  };

  const handleIncrement = () => {
    setQuantity(quantity + 1);
  };

  const handleDecrement = () => {
    const newQty = Math.max(0, quantity - 1);
    if (newQty === 0 && quantity > 0) {
      addToCart(quantity);
    } else {
      setQuantity(newQty);
    }
  };

  const handleAddToCart = () => {
    if (quantity > 0) {
      addToCart(quantity);
    }
  };

  const handleWeightSelect = (weightOption: WeightOption) => {
    setSelectedWeight(weightOption);
    setQuantity(0); // Reset quantity when weight changes
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="premium-card group relative flex flex-col h-full"
    >
      {/* Image Section */}
      <div className="relative aspect-square overflow-hidden rounded-t-lg bg-gradient-to-br from-gray-100 to-gray-200">
        {imageError ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center">
            <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center mb-2">
              <span className="text-xl">📦</span>
            </div>
            <p className="text-xs font-bold text-gray-700 line-clamp-2">{name}</p>
            <p className="text-[10px] text-gray-500 mt-0.5">{itemCode}</p>
          </div>
        ) : (
          <img
            src={image}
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

        {currentDiscount && (
          <div className="absolute top-2 left-2 bg-green-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-lg shadow-green-500/30 flex items-center space-x-0.5 uppercase tracking-wider">
            <Sparkles className="w-2 h-2" />
            <span>{currentDiscount}% OFF</span>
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
        </div>

        {/* Weight Selector for weight-based products */}
        {type === 'weight' && weightOptions && weightOptions.length > 0 && (
          <WeightSelector
            weights={weightOptions}
            selectedWeight={selectedWeight?.weight}
            onWeightSelect={handleWeightSelect}
          />
        )}

        {/* Price and Add to Cart */}
        <div className="flex items-center justify-between mt-auto">
          <div className="flex flex-col">
            {selectedWeight ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-primary leading-none">
                    ₹{currentPrice}
                  </span>
                  {currentOriginalPrice && (
                    <span className="text-[10px] text-text-muted line-through font-medium">
                      ₹{currentOriginalPrice}
                    </span>
                  )}
                </div>
                <span className="text-[9px] text-text-muted">
                  for {selectedWeight.weight}
                </span>
              </>
            ) : (
              <>
                <span className="text-lg font-black text-primary leading-none">₹{currentPrice}</span>
                {discount && (
                  <span className="text-[10px] text-text-muted line-through font-medium">
                    ₹{Math.round(currentPrice / (1 - discount / 100))}
                  </span>
                )}
              </>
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

export default WeightBasedProductCard;
