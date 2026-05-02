import React, { useState, useEffect } from 'react';
import { CATEGORIES as STATIC_CATEGORIES } from '../data/categories';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface Category {
  _id: string;
  itemName: string;
}

interface Product {
  _id: string;
  productName: string;
  itemMasterId?: {
    _id: string;
    itemName: string;
  };
}

const CategoriesSection: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const response = await axios.get(`${API_URL}/item-master`);
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Fall back to static categories if API fails
      setCategories([]);
    }
  };

  const fetchProducts = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const response = await axios.get(`${API_URL}/products?inventoryType=grocery`);
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    }
  };

  const handleCategoryClick = (categoryName: string) => {
    // Format category name for URL (replace spaces with hyphens, lowercase)
    const formattedName = categoryName.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and');
    navigate(`/category/${formattedName}`);
  };

  // Use dynamic categories if available, otherwise fall back to static
  const displayCategories = categories.length > 0
    ? categories.map((cat, index) => {
        // Count products for this category
        const productCount = products.filter(product =>
          product.itemMasterId?.itemName === cat.itemName
        ).length;

        return {
          id: cat._id,
          name: cat.itemName,
          image: STATIC_CATEGORIES[index % STATIC_CATEGORIES.length].image,
          itemCount: productCount // Dynamic product count
        };
      })
    : STATIC_CATEGORIES;

  return (
    <div className="mb-12">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Grocery Category</h2>
        <button
          onClick={() => navigate('/categories')}
          className="text-emerald-600 hover:text-emerald-700 font-semibold text-sm"
        >
          View All →
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 gap-4">
        {displayCategories.map((category) => (
          <div
            key={category.id}
            onClick={() => handleCategoryClick(category.name)}
            className="group cursor-pointer"
          >
            {/* Category Card */}
            <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 group-hover:border-indigo-200">
              {/* Image Container */}
              <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 p-4">
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover rounded-lg group-hover:scale-110 transition-transform duration-300"
                />
              </div>

              {/* Category Info */}
              <div className="p-3 text-center">
                <h3 className="text-sm font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors line-clamp-2">
                  {category.name}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {category.itemCount} {category.itemCount === 1 ? 'item' : 'items'}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoriesSection;
