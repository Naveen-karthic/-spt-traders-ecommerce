import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Filter, Grid3x3, List, Search, X } from 'lucide-react';
import { getCategoriesByModule, Category as StaticCategory } from '../data/modules';
import axios from 'axios';
import CategoryCard from '../components/CategoryCard';

interface FertilizerCategory {
  _id: string;
  categoryName: string;
  createdAt?: string;
}

const ModuleCategoriesPage: React.FC = () => {
  const { moduleType } = useParams<{ moduleType: string }>();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<StaticCategory[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<StaticCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilter, setShowFilter] = useState(false);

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

  useEffect(() => {
    fetchCategories();
  }, [moduleType]);

  // Filter categories based on search query
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter(category =>
        category.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCategories(filtered);
    }
  }, [searchQuery, categories]);

  const fetchCategories = async () => {
    try {
      setLoading(true);

      if (moduleType === 'fertilizer') {
        // Fetch fertilizer categories from database
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        const response = await axios.get(`${API_URL}/fertilizer-categories`);
        const fertilizerCats: FertilizerCategory[] = response.data.categories || [];

        // Transform database categories to match Category interface
        const formattedCategories: StaticCategory[] = fertilizerCats.map((cat, index) => ({
          id: cat._id,
          name: cat.categoryName,
          image: `https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=200`, // Use fertilizer-related image
          itemCount: 0 // Can be fetched separately if needed
        }));

        setCategories(formattedCategories);
        setFilteredCategories(formattedCategories);
      } else if (moduleType) {
        // Use static categories for other modules (like grocery)
        const staticCats = getCategoriesByModule(moduleType);
        setCategories(staticCats);
        setFilteredCategories(staticCats);
      } else {
        setCategories([]);
        setFilteredCategories([]);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Fall back to static categories on error
      if (moduleType) {
        const fallbackCats = getCategoriesByModule(moduleType);
        setCategories(fallbackCats);
        setFilteredCategories(fallbackCats);
      } else {
        setCategories([]);
        setFilteredCategories([]);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!module) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Module not found</h2>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading categories...</p>
        </div>
      </div>
    );
  }

  const handleCategoryClick = (categoryName: string) => {
    const formattedName = categoryName.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and');
    navigate(`/module/${moduleType}/category/${formattedName}`);
  };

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
                <h1 className="text-xl font-bold text-gray-800">{module.name} Categories</h1>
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
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Categories Found</h3>
            <p className="text-gray-500">
              {moduleType === 'fertilizer'
                ? 'No fertilizer categories available.'
                : 'No categories available.'}
            </p>
          </div>
        ) : (
          <>
            {/* Categories Grid */}
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3">
                {filteredCategories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    _id={category.id}
                    name={category.name}
                    image={category.image}
                    itemCount={category.itemCount || 0}
                    onClick={() => handleCategoryClick(category.name)}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredCategories.map((category) => (
                  <div
                    key={category.id}
                    onClick={() => handleCategoryClick(category.name)}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer flex items-center space-x-4"
                  >
                    <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-800 mb-1">{category.name}</h3>
                      {category.itemCount > 0 && (
                        <p className="text-xs text-gray-500">{category.itemCount} items</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Load More Button */}
            <div className="mt-8 text-center">
              <button className="px-8 py-3 bg-white border-2 border-indigo-600 text-indigo-600 font-semibold rounded-xl hover:bg-indigo-50 transition-colors">
                Load More Categories
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ModuleCategoriesPage;
