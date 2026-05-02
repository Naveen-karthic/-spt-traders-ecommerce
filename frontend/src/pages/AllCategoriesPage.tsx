import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowLeft } from 'lucide-react';
import CategoryCard from '../components/CategoryCard';
import { getCategoriesWithProductCounts, CategoryWithCount } from '../services/categoryService';

const AllCategoriesPage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch categories from database
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const data = await getCategoriesWithProductCounts();
        setCategories(data);
        setFilteredCategories(data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Filter categories based on search query
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter(category =>
        category.itemName.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCategories(filtered);
    }
  }, [searchQuery, categories]);

  // Convert category name to URL-friendly format
  const formatUrlName = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .replace(/&/g, '-and-');
  };

  // Get default image for category based on name
  const getCategoryImage = (categoryName: string): string => {
    const name = categoryName.toLowerCase();

    if (name.includes('rice') || name.includes('grain')) {
      return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('dal') || name.includes('pulse') || name.includes('lentil')) {
      return 'https://images.unsplash.com/photo-1596477044049-71cbd8fa7e83?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('atta') || name.includes('flour')) {
      return 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('oil') || name.includes('ghee')) {
      return 'https://images.unsplash.com/photo-1474979266404-7eaacbad93c5?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('sugar') || name.includes('salt')) {
      return 'https://images.unsplash.com/photo-1589985664009-ecf9aeef7f19?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('spice') || name.includes('masala')) {
      return 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('dry fruit') || name.includes('nut')) {
      return 'https://images.unsplash.com/photo-1508061253366-f7da158b6d96?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('biscuit') || name.includes('cookie')) {
      return 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('chip') || name.includes('namkeen')) {
      return 'https://images.unsplash.com/photo-1566478941049-3f7e6d56f714?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('tea')) {
      return 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('coffee')) {
      return 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&q=80&w=400';
    }
    if (name.includes('breakfast')) {
      return 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&q=80&w=400';
    }

    // Default image
    return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400';
  };

  const handleCategoryClick = (category: CategoryWithCount) => {
    const urlName = formatUrlName(category.itemName);
    navigate(`/category/${urlName}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl font-semibold text-gray-600">Loading categories...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-40">
        <div className="w-full px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-800">All Categories</h1>
                <p className="text-sm text-gray-500">{categories.length} Categories</p>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full px-4 py-6">
        {filteredCategories.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Categories Found</h3>
            <p className="text-gray-500">
              {searchQuery
                ? `No categories match "${searchQuery}"`
                : 'No categories available yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredCategories.map((category) => (
              <CategoryCard
                key={category._id}
                _id={category._id}
                name={category.itemName}
                image={getCategoryImage(category.itemName)}
                itemCount={category.productCount}
                onClick={() => handleCategoryClick(category)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllCategoriesPage;
