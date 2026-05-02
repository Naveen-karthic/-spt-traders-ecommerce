import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Filter, Grid3x3, List } from 'lucide-react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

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
  manufactureDate?: string;
  expiryDate?: string;
}

const CategoryProductsPage: React.FC = () => {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Format the category name for display
  const formatDisplayName = (urlName: string) => {
    return urlName
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
      .replace(/And/g, '&');
  };

  const displayName = formatDisplayName(name || '');

  // Fetch products for this category
  useEffect(() => {
    const fetchProducts = async () => {
      if (!name) return;

      try {
        setLoading(true);
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        const response = await axios.get(`${API_URL}/products`);
        const allProducts = response.data.products || [];

        // Filter products by category name
        const categoryProducts = allProducts.filter((product: Product) =>
          product.itemMasterId?.itemName === displayName
        );

        setProducts(categoryProducts);
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [name, displayName]);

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

  // Helper function to get fallback image
  const getFallbackImage = (productName: string, categoryName: string) => {
    const keywords = productName.toLowerCase();

    if (categoryName?.toLowerCase().includes('rice')) {
      return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400';
    }
    if (categoryName?.toLowerCase().includes('oil') || keywords.includes('oil')) {
      return 'https://images.unsplash.com/photo-1474979266404-7eaacbad93c5?auto=format&fit=crop&q=80&w=400';
    }
    if (categoryName?.toLowerCase().includes('dairy') || keywords.includes('ghee')) {
      return 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&q=80&w=400';
    }

    // Default grocery image
    return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400';
  };

  // Format product for ProductCard
  const formatProductForCard = (product: Product) => {
    const oldPrice = product.discount > 0
      ? Math.round(product.price / (1 - product.discount / 100))
      : product.price;

    const finalImage = product.image
      ? (getImageUrl(product.image) || getFallbackImage(product.productName, displayName))
      : getFallbackImage(product.productName, displayName);

    return {
      _id: product._id,
      name: product.productName,
      itemCode: product.itemCode,
      price: product.price,
      oldPrice: oldPrice,
      discount: product.discount || 0,
      image: finalImage,
      manufactureDate: product.manufactureDate,
      expiryDate: product.expiryDate
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl font-semibold text-gray-600">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-40">
        <div className="w-full px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-800">{displayName}</h1>
                <p className="text-sm text-gray-500">{products.length} Products</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Filter className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Filters</span>
              </button>
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button className="p-2 bg-indigo-600 text-white">
                  <Grid3x3 className="w-4 h-4" />
                </button>
                <button className="p-2 hover:bg-gray-50">
                  <List className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full px-4 py-6">
        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Products Found</h3>
            <p className="text-gray-500">
              No products available in {displayName} category yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.map((product) => (
              <ProductCard key={product._id} {...formatProductForCard(product)} />
            ))}
          </div>
        )}

        {/* Load More Button - Hide if no products */}
        {products.length > 0 && (
          <div className="mt-8 text-center">
            <button className="px-8 py-3 bg-white border-2 border-indigo-600 text-indigo-600 font-semibold rounded-xl hover:bg-indigo-50 transition-colors">
              Load More Products
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryProductsPage;
