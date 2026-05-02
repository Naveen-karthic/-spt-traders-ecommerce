import React, { useEffect, useState } from 'react';
import WeightBasedProductCard from '../components/WeightBasedProductCard';

/**
 * Example Usage: Seeds Category Page with Weight-Based Pricing
 * URL: http://localhost:5173/category/seeds/products
 */
const SeedsProductsExample: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    // In real app: fetch from your Laravel backend
    const mockProducts = [
      {
        id: 1,
        name: "Organic Tomato Seeds",
        item_code: "SEED-TOM-001",
        description: "High-yield hybrid tomato seeds",
        pricing_type: "weight",
        base_price: 100,
        image: "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=400",
        weight_options: [
          {
            weight: "1kg",
            price: 100,
            original_price: null,
            is_best_value: false
          },
          {
            weight: "2kg",
            price: 180,
            original_price: 200,
            is_best_value: false
          },
          {
            weight: "3kg",
            price: 250,
            original_price: 300,
            is_best_value: true
          }
        ]
      },
      {
        id: 2,
        name: "Hybrid Pumpkin Seeds",
        item_code: "SEED-PUM-001",
        description: "Premium pumpkin seeds for large fruits",
        pricing_type: "weight",
        base_price: 150,
        image: "https://images.unsplash.com/photo-1597526671978-a2d6c9bf658b?w=400",
        weight_options: [
          {
            weight: "500g",
            price: 80,
            original_price: null,
            is_best_value: false
          },
          {
            weight: "1kg",
            price: 150,
            original_price: null,
            is_best_value: false
          },
          {
            weight: "2kg",
            price: 270,
            original_price: 300,
            is_best_value: true
          }
        ]
      },
      {
        id: 3,
        name: "Sunflower Seeds",
        item_code: "SEED-SUN-001",
        description: "Giant sunflower seeds for garden",
        pricing_type: "weight",
        base_price: 80,
        image: "https://images.unsplash.com/photo-1550176498-91f74a1d99c6?w=400",
        weight_options: [
          {
            weight: "500g",
            price: 50,
            original_price: null,
            is_best_value: false
          },
          {
            weight: "1kg",
            price: 80,
            original_price: null,
            is_best_value: false
          },
          {
            weight: "2kg",
            price: 140,
            original_price: 160,
            is_best_value: true
          }
        ]
      },
      {
        id: 4,
        name: "Organic Carrot Seeds",
        item_code: "SEED-CAR-001",
        description: "Sweet and crunchy carrot seeds",
        pricing_type: "weight",
        base_price: 120,
        discount: 5,
        image: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400",
        weight_options: [
          {
            weight: "1kg",
            price: 120,
            original_price: null,
            is_best_value: false
          },
          {
            weight: "2kg",
            price: 220,
            original_price: 240,
            is_best_value: false
          },
          {
            weight: "3kg",
            price: 300,
            original_price: 360,
            is_best_value: true
          }
        ]
      },
      // Example: Unit-based product (no weight options)
      {
        id: 5,
        name: "Gardening Tool Set",
        item_code: "TOOL-SET-001",
        description: "Complete gardening tools kit",
        pricing_type: "unit",
        base_price: 1499,
        discount: 15,
        image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400",
        weight_options: null
      }
    ];

    setProducts(mockProducts);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-primary mb-2">
            Seeds Collection
          </h1>
          <p className="text-text-muted">
            Premium quality seeds for your garden • Available in multiple weight options
          </p>
        </div>

        {/* Info Banner */}
        <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white text-lg">💰</span>
            </div>
            <div>
              <h3 className="font-bold text-green-800">Bulk Discount Available!</h3>
              <p className="text-sm text-green-700">
                Buy more and save! Select 2kg or 3kg for better prices per kg
              </p>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <WeightBasedProductCard
              key={product.id}
              _id={product.id.toString()}
              name={product.name}
              itemCode={product.item_code}
              basePrice={product.base_price}
              discount={product.discount}
              image={product.image}
              type={product.pricing_type}
              weightOptions={product.weight_options}
            />
          ))}
        </div>

        {/* Empty State */}
        {products.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🌱</div>
            <h3 className="text-2xl font-bold text-primary mb-2">No Seeds Found</h3>
            <p className="text-text-muted">Check back later for new products</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SeedsProductsExample;
