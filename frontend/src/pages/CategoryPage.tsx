import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Filter, Grid3x3, List, Search, X } from 'lucide-react';
import CategoryCard from '../components/CategoryCard';
import { getCategoriesWithProductCounts, CategoryWithCount } from '../services/categoryService';

const CategoryPage: React.FC = () => {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoriesScroll, setCategoriesScroll] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilter, setShowFilter] = useState(false);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);

        // Fetch categories
        const categoriesData = await getCategoriesWithProductCounts();
        setCategories(categoriesData);
        setFilteredCategories(categoriesData);
      } catch (error) {
        console.error('Error fetching categories:', error);
        setCategories([]);
        setFilteredCategories([]);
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

    return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400';
  };

  // Convert category name to URL-friendly format
  const formatUrlName = (categoryName: string) => {
    return categoryName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .replace(/&/g, '-and-');
  };

  // Handle category click - navigate to category products page
  const handleCategoryClick = (category: CategoryWithCount) => {
    const urlName = formatUrlName(category.itemName);
    navigate(`/category/${urlName}/products`);
  };

  // Scroll categories
  const scrollCategories = (direction: 'left' | 'right') => {
    const container = document.getElementById('categories-container');
    if (container) {
      const scrollAmount = 300;
      const newScroll = direction === 'left'
        ? container.scrollLeft - scrollAmount
        : container.scrollLeft + scrollAmount;
      container.scrollTo({ left: newScroll, behavior: 'smooth' });
      setCategoriesScroll(newScroll);
    }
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
                <h1 className="text-xl font-bold text-gray-800">
                  Browse Categories
                </h1>
                <p className="text-sm text-gray-500">{filteredCategories.length} Categories</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowFilter(!showFilter)}
                className={`flex items-center space-x-2 px-4 py-2 border rounded-lg transition-colors ${
                  showFilter ? 'bg-indigo-50 border-indigo-600' : 'border-gray-300 hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Filters</span>
              </button>
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'hover:bg-gray-50'}`}
                >
                  <Grid3x3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'hover:bg-gray-50'}`}
                >
                  <List className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilter && (
        <div className="bg-white border-b border-gray-200 px-4 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          {searchQuery && (
            <p className="text-sm text-gray-500 mt-2">
              Found {filteredCategories.length} of {categories.length} categories
            </p>
          )}
        </div>
      )}

      {/* Main Content */}
      <div className="w-full px-4 py-6">
        {/* Categories Section */}
        {filteredCategories.length === 0 && categories.length > 0 ? (
          <div className="text-center py-16">
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Categories Found</h3>
            <p className="text-gray-500">
              No categories match "{searchQuery}"
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Clear Search
            </button>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Categories Yet</h3>
            <p className="text-gray-500">
              No categories available yet.
            </p>
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? (
              /* Grid View - Scrollable Horizontal List */
              <div className="relative">
                {/* Left Scroll Button */}
                <button
                  onClick={() => scrollCategories('left')}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:bg-gray-50 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-700" />
                </button>

                {/* Categories Cards */}
                <div
                  id="categories-container"
                  className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-10"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {filteredCategories.map((category) => (
                    <div
                      key={category._id}
                      className="flex-shrink-0 w-32"
                    >
                      <CategoryCard
                        _id={category._id}
                        name={category.itemName}
                        image={getCategoryImage(category.itemName)}
                        itemCount={category.productCount}
                        onClick={() => handleCategoryClick(category)}
                      />
                    </div>
                  ))}
                </div>

                {/* Right Scroll Button */}
                <button
                  onClick={() => scrollCategories('right')}
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:bg-gray-50 transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-gray-700" />
                </button>
              </div>
            ) : (
              /* List View */
              <div className="space-y-3">
                {filteredCategories.map((category) => (
                  <div
                    key={category._id}
                    onClick={() => handleCategoryClick(category)}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer flex items-center space-x-4"
                  >
                    <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={getCategoryImage(category.itemName)}
                        alt={category.itemName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-800 mb-1">{category.itemName}</h3>
                      <div className="flex items-center mb-1">
                        <div className="bg-green-600 text-white text-xs px-1.5 py-0.5 rounded flex items-center">
                          <span>4.5</span>
                          <span className="ml-0.5">★</span>
                        </div>
                        <span className="text-xs text-gray-500 ml-1.5">({category.productCount || 0} items)</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
