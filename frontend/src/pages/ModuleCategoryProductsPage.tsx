import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Filter, Grid3x3, List } from 'lucide-react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

interface FertilizerProduct {
  _id: string;
  productName: string;
  itemCode: string;
  price: number;
  discount: number;
  unit: string;
  image?: string;
  fertilizerCategoryId: {
    _id: string;
    categoryName: string;
  };
}

interface FertilizerCategory {
  _id: string;
  categoryName: string;
}

const ModuleCategoryProductsPage: React.FC = () => {
  const { moduleType, categoryName } = useParams<{ moduleType: string; categoryName: string }>();
  const navigate = useNavigate();
  const [products, setProducts] = useState<FertilizerProduct[]>([]);
  const [categories, setCategories] = useState<FertilizerCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryId, setCategoryId] = useState<string | null>(null);

  const modules = [
    {
      id: 'grocery',
      name: 'Grocery',
      icon: '🛒',
      description: 'Fresh groceries delivered to your doorstep',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'
    },
    {
      id: 'fertilizer',
      name: 'Fertilizer',
      icon: '🌱',
      description: 'Quality fertilizers for your farm',
      image: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=400'
    }
  ];

  const module = modules.find((m) => m.id === moduleType);

  // Format the category name for display
  const formatDisplayName = (urlName: string) => {
    return urlName
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
      .replace(/And/g, '&');
  };

  const displayName = formatDisplayName(categoryName || '');

  useEffect(() => {
    if (moduleType === 'fertilizer') {
      fetchFertilizerCategories();
    }
  }, [moduleType]);

  useEffect(() => {
    if (moduleType === 'fertilizer' && categoryName) {
      fetchFertilizerProducts();
    }
  }, [categoryName, categoryId]);

  const fetchFertilizerCategories = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const response = await axios.get(`${API_URL}/fertilizer-categories`);
      const cats: FertilizerCategory[] = response.data.categories || [];
      setCategories(cats);

      // Find category ID that matches the category name from URL
      const matchedCategory = cats.find(
        (cat) => cat.categoryName.toLowerCase() === displayName.toLowerCase()
      );
      if (matchedCategory) {
        setCategoryId(matchedCategory._id);
      }
    } catch (error) {
      console.error('Error fetching fertilizer categories:', error);
    }
  };

  const fetchFertilizerProducts = async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const response = await axios.get(`${API_URL}/fertilizer-products`);

      let filteredProducts = response.data.products || [];

      // Filter by category if categoryId is set
      if (categoryId) {
        filteredProducts = filteredProducts.filter(
          (product: FertilizerProduct) => product.fertilizerCategoryId?._id === categoryId
        );
      }

      setProducts(filteredProducts);
    } catch (error) {
      console.error('Error fetching fertilizer products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  // For fertilizer module, use dynamic products; for grocery, use mock products (for now)
  const displayProducts = moduleType === 'fertilizer' ? products : [];

  // Format product for display
  const formatProductForDisplay = (product: FertilizerProduct) => {
    const oldPrice = product.discount > 0
      ? Math.round(product.price / (1 - product.discount / 100))
      : product.price;

    // Helper function to get full image URL
    const getImageUrl = (imagePath?: string) => {
      if (!imagePath) return null;
      if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        return imagePath;
      }
      let API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      if (API_URL.endsWith('/api')) {
        API_URL = API_URL.slice(0, -4);
      }
      return `${API_URL}${imagePath}`;
    };

    // Generate fallback image based on product name
    const getFallbackImage = (productName: string) => {
      const keywords = productName.toLowerCase();
      if (keywords.includes('urea')) {
        return 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400';
      }
      if (keywords.includes('potash') || keywords.includes('mop')) {
        return 'https://images.unsplash.com/photo-1628348351490-5d822e3c814e?auto=format&fit=crop&q=80&w=400';
      }
      return 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=400';
    };

    const finalImage = product.image
      ? getImageUrl(product.image) || getFallbackImage(product.productName)
      : getFallbackImage(product.productName);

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

  const formattedProducts = displayProducts.map(formatProductForDisplay);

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
                <p className="text-sm text-gray-500">{formattedProducts.length} Products</p>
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
        {formattedProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Products Found</h3>
            <p className="text-gray-500">
              {moduleType === 'fertilizer'
                ? 'No fertilizer products found in this category. Add some in the admin panel.'
                : 'No products available for this category.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {formattedProducts.map((product) => (
              <ProductCard key={product._id} {...product} />
            ))}
          </div>
        )}

        {/* Load More Button */}
        {formattedProducts.length > 0 && (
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

export default ModuleCategoryProductsPage;
