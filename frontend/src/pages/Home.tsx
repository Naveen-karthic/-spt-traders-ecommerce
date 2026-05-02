import React, { useState, useEffect } from 'react';
import { ShoppingCart, Sparkles, Filter, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import ProductCard from '../components/ProductCard';
import CategoriesSection from '../components/CategoriesSection';
import FertilizerCategoriesSection from '../components/FertilizerCategoriesSection';

interface Product {
  _id: string;
  productName: string;
  itemCode: string;
  price: number;
  discount: number;
  image?: string;
  itemMasterId?: {
    _id: string;
    itemName: string;
  };
}

interface Category {
  _id: string;
  itemName: string;
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, cartCount, cartTotal } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    fetchProducts();
    fetchCategories();

    // Auto-rotate banner every 5 seconds
    const bannerInterval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % 3);
    }, 5000);

    return () => {
      clearInterval(bannerInterval);
    };
  }, []);

  const fetchCategories = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const response = await axios.get(`${API_URL}/item-master`);
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const response = await axios.get(`${API_URL}/products`);
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    if (selectedCategory === "All") return true;
    return product.itemMasterId?.itemName === selectedCategory;
  });

  const formatProductForCard = (product: Product) => {
    const oldPrice = product.discount > 0
      ? Math.round(product.price / (1 - product.discount / 100))
      : product.price;

    // Helper function to get full image URL
    const getImageUrl = (imagePath?: string) => {
      if (!imagePath) return null;
      if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        return imagePath;
      }
      // Get API URL and remove /api suffix if present
      let API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      if (API_URL.endsWith('/api')) {
        API_URL = API_URL.slice(0, -4);
      }
      return `${API_URL}${imagePath}`;
    };

    // Generate fallback image based on product name and category
    const getFallbackImage = (productName: string, categoryName: string) => {
      const keywords = productName.toLowerCase();

      // Category-based images
      if (categoryName?.toLowerCase().includes('rice')) {
        return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400';
      }
      if (categoryName?.toLowerCase().includes('oil') || keywords.includes('oil')) {
        return 'https://images.unsplash.com/photo-1474979266404-7eaacbad93c5?auto=format&fit=crop&q=80&w=400';
      }
      if (categoryName?.toLowerCase().includes('sweetener') || keywords.includes('honey') || keywords.includes('sugar')) {
        return 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=400';
      }
      if (categoryName?.toLowerCase().includes('dry fruit') || keywords.includes('almond') || keywords.includes('cashew')) {
        return 'https://images.unsplash.com/photo-1508061253366-f7da158b6d96?auto=format&fit=crop&q=80&w=400';
      }
      if (categoryName?.toLowerCase().includes('dairy') || keywords.includes('milk') || keywords.includes('ghee')) {
        return 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&q=80&w=400';
      }

      // Default grocery image
      return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400';
    };

    // Use uploaded image if available, otherwise use fallback
    const finalImage = product.image
      ? (getImageUrl(product.image) || getFallbackImage(product.productName, product.itemMasterId?.itemName || ''))
      : getFallbackImage(product.productName, product.itemMasterId?.itemName || '');

    return {
      _id: product._id,
      name: product.productName,
      itemCode: product.itemCode,
      price: product.price,
      oldPrice: oldPrice,
      discount: product.discount || 0,
      image: finalImage
    };
  };

  // Get banner data from products
  const bannerDeals = [
    {
      title: "Big Billion Days",
      highlight: "MEGA SALE",
      subtitle: "Up to 80% Off on Grocery & Fertilizers",
      buttonText: "Shop Now",
      gradient: "from-blue-600 via-blue-700 to-indigo-800",
      bgColor: "bg-blue-600",
      emoji: "🎉",
      badge: "LIMITED TIME"
    },
    {
      title: "Fresh Grocery",
      highlight: "BEST DEALS",
      subtitle: products.filter(p => p.discount > 0).length > 0
        ? `Up to ${Math.max(...products.map(p => p.discount))}% Off on Selected Items`
        : "Quality Products at Best Prices",
      buttonText: "Explore Grocery",
      gradient: "from-green-600 via-emerald-600 to-teal-700",
      bgColor: "bg-green-600",
      emoji: "🥗",
      badge: "FRESH STOCK"
    },
    {
      title: "Fertilizer",
      highlight: "SPECIAL OFFER",
      subtitle: products.length > 0 ? `${products.length}+ Products Available` : "Shop Agricultural Products",
      buttonText: "View Products",
      gradient: "from-orange-500 via-amber-500 to-yellow-600",
      bgColor: "bg-orange-600",
      emoji: "🌾",
      badge: "NEW ARRIVALS"
    }
  ];

  // Get top products for banner showcase
  const topProducts = products
    .filter(p => p.discount > 0)
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 3);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-lg font-semibold text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sub-Navbar with Categories - Flipkart Style */}
      <div className="bg-white shadow-sm border-b">
        <div className="w-full px-4">
          <div className="flex items-center space-x-8 overflow-x-auto py-4 scrollbar-hide">
            <div className="flex flex-col items-center min-w-[80px] cursor-pointer group" onClick={() => navigate('/category/rice-and-grains')}>
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mb-2 group-hover:shadow-lg transition-shadow">
                <span className="text-2xl">🏪</span>
              </div>
              <span className="text-xs font-medium text-gray-700 group-hover:text-blue-600">Grocery</span>
            </div>
            <div className="flex flex-col items-center min-w-[80px] cursor-pointer group" onClick={() => navigate('/module/fertilizer/categories')}>
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center mb-2 group-hover:shadow-lg transition-shadow">
                <span className="text-2xl">🌱</span>
              </div>
              <span className="text-xs font-medium text-gray-700 group-hover:text-blue-600">Fertilizers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Banner Carousel */}
      <div className="bg-white shadow-sm my-4">
        <div className="w-full px-4 py-4">
          <div className="relative rounded-xl overflow-hidden shadow-lg">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBanner}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.6 }}
                className={`relative bg-gradient-to-br ${bannerDeals[currentBanner].gradient} p-6 md:p-10 overflow-hidden`}
              >
                {/* Decorative Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>
                </div>

                {/* Badge */}
                <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm border border-white/30 px-4 py-1.5 rounded-full">
                  <span className="text-white text-xs font-bold tracking-wider">{bannerDeals[currentBanner].badge}</span>
                </div>

                {/* Main Content */}
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  {/* Left Side - Text Content */}
                  <div className="flex-1 text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-3 mb-3">
                      <span className="text-5xl">{bannerDeals[currentBanner].emoji}</span>
                      <div>
                        <p className="text-white/80 text-sm font-medium tracking-wide">{bannerDeals[currentBanner].title}</p>
                        <h2 className="text-4xl md:text-5xl font-black text-white leading-tight">
                          {bannerDeals[currentBanner].highlight}
                        </h2>
                      </div>
                    </div>
                    <p className="text-white/90 text-lg md:text-xl mb-6 max-w-lg">
                      {bannerDeals[currentBanner].subtitle}
                    </p>
                    <button
                      onClick={() => {
                        if (currentBanner === 0) navigate('/');
                        else if (currentBanner === 1) navigate('/category/rice-and-grains');
                        else if (currentBanner === 2) navigate('/module/fertilizer/categories');
                      }}
                      className="bg-white text-gray-900 px-8 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    >
                      {bannerDeals[currentBanner].buttonText}
                    </button>
                  </div>

                  {/* Right Side - Product Showcase */}
                  <div className="flex-1 flex justify-center">
                    <div className="relative w-full max-w-md">
                      {topProducts.length > 0 ? (
                        <div className="flex gap-3 items-end justify-center">
                          {topProducts.slice(0, 3).map((product, idx) => (
                            <motion.div
                              key={product._id}
                              initial={{ y: 20, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              transition={{ delay: idx * 0.1 }}
                              className="bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-xl"
                              style={{
                                transform: `translateY(${idx * 10}px)`,
                              }}
                            >
                              <div className="w-20 h-20 md:w-24 md:h-24 bg-gray-100 rounded-lg mb-2 overflow-hidden">
                                <img
                                  src={formatProductForCard(product).image}
                                  alt={product.productName}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <p className="text-xs font-medium text-gray-800 truncate max-w-[80px]">
                                {product.productName}
                              </p>
                              <div className="flex items-center gap-1 mt-1">
                                <span className="text-sm font-bold text-green-600">{product.discount}%</span>
                                <span className="text-xs text-gray-500 line-through">₹{Math.round(product.price / (1 - product.discount / 100))}</span>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center">
                          <div className="bg-white/20 backdrop-blur-sm rounded-full p-8 inline-block">
                            <span className="text-8xl">🛒</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute bottom-4 right-4 flex gap-2">
                  <div className="w-3 h-3 bg-white/40 rounded-full"></div>
                  <div className="w-3 h-3 bg-white/60 rounded-full"></div>
                  <div className="w-3 h-3 bg-white/80 rounded-full"></div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Banner Navigation Dots */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-3 z-20">
              {bannerDeals.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentBanner(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentBanner === index ? 'bg-white w-10 shadow-lg' : 'bg-white/50 hover:bg-white/70 w-2'
                  }`}
                />
              ))}
            </div>

            {/* Banner Navigation Arrows */}
            <button
              onClick={() => setCurrentBanner((prev) => (prev === 0 ? 2 : prev - 1))}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white p-3 rounded-full transition-all z-20 hover:scale-110"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => setCurrentBanner((prev) => (prev + 1) % 3)}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white p-3 rounded-full transition-all z-20 hover:scale-110"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Categories Section - Flipkart Style */}
      <div className="w-full px-4 py-6">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <CategoriesSection />
        </div>
      </div>

      {/* Fertilizer Categories Section */}
      <div className="w-full px-4 py-6">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <FertilizerCategoriesSection />
        </div>
      </div>

      {/* Deals Section - Flipkart Style */}
      <div className="w-full px-4 py-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Deals of the Day</h2>
              <p className="text-sm text-gray-500">{filteredProducts.length} Products</p>
            </div>
            <button className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700 transition-colors">
              View All
            </button>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center space-x-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory("All")}
              className={`px-6 py-2 rounded font-medium text-sm whitespace-nowrap transition-colors ${
                selectedCategory === "All"
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Products
            </button>
            {categories.map((category) => (
              <button
                key={category._id}
                onClick={() => setSelectedCategory(category.itemName)}
                className={`px-6 py-2 rounded font-medium text-sm whitespace-nowrap transition-colors ${
                  selectedCategory === category.itemName
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.itemName}
              </button>
            ))}
          </div>

          {/* Products Grid - Flipkart Style */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Filter className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No Products Found</h3>
              <p className="text-gray-500">
                {selectedCategory === "All"
                  ? "No products available yet."
                  : `No products in ${selectedCategory} category.`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {filteredProducts.map((product, index) => (
                <div
                  key={product._id}
                  className="bg-white border rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer group"
                >
                  {/* Product Image */}
                  <div className="aspect-square mb-4 relative">
                    <img
                      src={formatProductForCard(product).image}
                      alt={product.productName}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                    />
                    {formatProductForCard(product).discount > 0 && (
                      <div className="absolute top-0 left-0 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-br-lg">
                        {formatProductForCard(product).discount}% OFF
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <h3 className="text-sm font-medium text-gray-800 mb-1 line-clamp-2">
                    {product.productName}
                  </h3>
                  <p className="text-xs text-gray-500 mb-2">{product.itemCode}</p>

                  {/* Rating Badge */}
                  <div className="flex items-center mb-2">
                    <div className="bg-green-600 text-white text-xs px-1.5 py-0.5 rounded flex items-center">
                      <span>4.5</span>
                      <span className="ml-0.5">★</span>
                    </div>
                    <span className="text-xs text-gray-500 ml-1">(24)</span>
                  </div>

                  {/* Price */}
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="text-base font-bold text-gray-900">
                      ₹{product.price}
                    </span>
                    {formatProductForCard(product).oldPrice > product.price && (
                      <span className="text-sm text-gray-400 line-through">
                        ₹{formatProductForCard(product).oldPrice}
                      </span>
                    )}
                  </div>

                  {/* Add to Cart Button - Simplified */}
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();

                      if (!user) {
                        alert('Please login to add items to cart');
                        navigate('/login');
                        return;
                      }

                      try {
                        await addToCart(product._id, 1, product.price);

                        // Show notification
                        const notification = document.createElement('div');
                        notification.className = 'fixed bottom-20 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50';
                        notification.textContent = 'Item added to cart!';
                        document.body.appendChild(notification);
                        setTimeout(() => notification.remove(), 2000);
                      } catch (error) {
                        console.error('Error adding to cart:', error);
                        alert('Failed to add item to cart');
                      }
                    }}
                    className="w-full bg-blue-600 text-white py-2 rounded font-medium text-sm hover:bg-blue-700 transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Cart Bar - Flipkart Style */}
      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.15)] p-4 z-50">
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <ShoppingCart className="w-8 h-8 text-blue-600" />
                <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600">
                  <span className="font-bold text-gray-900">{cartCount} {cartCount === 1 ? 'item' : 'items'}</span> in cart
                </p>
                <p className="text-lg font-bold text-gray-900">Total: ₹{cartTotal.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/cart')}
                className="bg-gray-100 text-gray-800 px-6 py-3 rounded font-semibold hover:bg-gray-200 transition-colors"
              >
                View Cart
              </button>
              <button
                onClick={() => navigate('/cart')}
                className="bg-orange-500 text-white px-8 py-3 rounded font-semibold hover:bg-orange-600 transition-colors flex items-center space-x-2"
              >
                <span>Checkout</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
