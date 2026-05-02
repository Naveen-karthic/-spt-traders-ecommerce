import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface FertilizerCategory {
  _id: string;
  categoryName: string;
}

interface FertilizerProduct {
  _id: string;
  productName: string;
  fertilizerCategoryId?: {
    _id: string;
    categoryName: string;
  };
}

const FertilizerCategoriesSection: React.FC = () => {
  const [categories, setCategories] = useState<FertilizerCategory[]>([]);
  const [products, setProducts] = useState<FertilizerProduct[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const response = await axios.get(`${API_URL}/fertilizer-categories`);
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Error fetching fertilizer categories:', error);
      setCategories([]);
    }
  };

  const fetchProducts = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const response = await axios.get(`${API_URL}/fertilizer-products`);
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Error fetching fertilizer products:', error);
      setProducts([]);
    }
  };

  const handleCategoryClick = (categoryName: string) => {
    // Format category name for URL
    const formattedName = categoryName.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and');
    navigate(`/module/fertilizer/category/${formattedName}`);
  };

  // Calculate product count for each category
  const getCategoryProductCount = (categoryId: string): number => {
    return products.filter(product =>
      product.fertilizerCategoryId?._id === categoryId ||
      product.fertilizerCategoryId === categoryId
    ).length;
  };

  // Get default image for fertilizer category based on name
  const getCategoryImage = (categoryName: string): string => {
    const name = categoryName.toLowerCase();

    if (name.includes('urea')) {
      return 'https://images.unsplash.com/photo-1625246483367-27f535ec2fcd?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('npk')) {
      return 'https://images.unsplash.com/photo-1555274175-75f79b09d5b8?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('organic') || name.includes('compost')) {
      return 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('potash') || name.includes('potassium')) {
      return 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('phosphate')) {
      return 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=400';
    }

    // Default fertilizer image
    return 'https://images.unsplash.com/photo-1574943320219-55ed6d9cd5d9?auto=format&fit=crop&q=80&w=400';
  };

  if (categories.length === 0) {
    return null; // Don't render if no categories
  }

  return (
    <div className="mb-12">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Fertilizer Category</h2>
        <button
          onClick={() => navigate('/module/fertilizer/categories')}
          className="text-emerald-600 hover:text-emerald-700 font-semibold text-sm"
        >
          View All →
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 gap-4">
        {categories.map((category) => (
          <div
            key={category._id}
            onClick={() => handleCategoryClick(category.categoryName)}
            className="group cursor-pointer"
          >
            {/* Category Card */}
            <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 group-hover:border-green-200">
              {/* Image Container */}
              <div className="aspect-square bg-gradient-to-br from-green-50 to-emerald-100 p-4">
                <img
                  src={getCategoryImage(category.categoryName)}
                  alt={category.categoryName}
                  className="w-full h-full object-cover rounded-lg group-hover:scale-110 transition-transform duration-300"
                />
              </div>

              {/* Category Info */}
              <div className="p-3 text-center">
                <h3 className="text-sm font-semibold text-gray-800 group-hover:text-green-600 transition-colors line-clamp-2">
                  {category.categoryName}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {getCategoryProductCount(category._id)} {getCategoryProductCount(category._id) === 1 ? 'item' : 'items'}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FertilizerCategoriesSection;
