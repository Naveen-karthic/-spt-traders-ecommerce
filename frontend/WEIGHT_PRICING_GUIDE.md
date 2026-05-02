# Weight-Based Pricing Implementation Guide

## 📋 Overview
This guide shows how to implement weight-based pricing for products like seeds, vegetables, and other items sold by weight.

---

## 🎯 Features
- ✅ Multiple weight options (1kg, 2kg, 3kg, etc.)
- ✅ Dynamic pricing with bulk discounts
- ✅ Visual discount indicators
- ✅ "Best Value" highlighting
- ✅ Cart integration with weight selection
- ✅ Beautiful animated UI

---

## 📦 Backend API Structure (Laravel)

### 1. Database Migration

```php
// create_weight_prices_table.php
public function up()
{
    Schema::create('weight_prices', function (Blueprint $table) {
        $table->id();
        $table->foreignId('product_id')->constrained()->onDelete('cascade');
        $table->string('weight'); // e.g., '1kg', '2kg', '3kg'
        $table->decimal('price', 10, 2);
        $table->decimal('original_price', 10, 2)->nullable();
        $table->boolean('is_best_value')->default(false);
        $table->integer('sort_order')->default(0);
        $table->timestamps();

        $table->unique(['product_id', 'weight']);
    });
}

// Update products table
public function up()
{
    Schema::table('products', function (Blueprint $table) {
        $table->enum('pricing_type', ['unit', 'weight'])->default('unit');
    });
}
```

### 2. Laravel Model

```php
// app/Models/Product.php
class Product extends Model
{
    protected $fillable = [
        'name',
        'item_code',
        'description',
        'pricing_type', // 'unit' or 'weight'
        'base_price',
        'image',
        // ... other fields
    ];

    public function weightPrices()
    {
        return $this->hasMany(WeightPrice::class)->orderBy('sort_order');
    }

    // Cast to JSON for API responses
    protected $casts = [
        'pricing_type' => 'string',
    ];

    // Scope for weight-based products
    public function scopeWeightBased($query)
    {
        return $query->where('pricing_type', 'weight');
    }
}

// app/Models/WeightPrice.php
class WeightPrice extends Model
{
    protected $fillable = [
        'product_id',
        'weight',
        'price',
        'original_price',
        'is_best_value',
        'sort_order',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'original_price' => 'decimal:2',
        'is_best_value' => 'boolean',
    ];
}
```

### 3. API Controller

```php
// app/Http/Controllers/ProductController.php

use App\Models\Product;
use App\Models\WeightPrice;

class ProductController extends Controller
{
    public function index()
    {
        $products = Product::with('weightPrices')
            ->where('is_active', true)
            ->get();

        return response()->json([
            'success' => true,
            'products' => $products->map(function ($product) {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'item_code' => $product->item_code,
                    'description' => $product->description,
                    'pricing_type' => $product->pricing_type,
                    'base_price' => (float) $product->base_price,
                    'discount' => $product->discount,
                    'image' => $product->image,
                    'weight_options' => $product->pricing_type === 'weight'
                        ? $product->weightPrices->map(function ($wp) {
                            return [
                                'weight' => $wp->weight,
                                'price' => (float) $wp->price,
                                'original_price' => $wp->original_price ? (float) $wp->original_price : null,
                                'is_best_value' => $wp->is_best_value,
                            ];
                        })->toArray()
                        : null,
                ];
            })
        ], 200);
    }

    public function show($id)
    {
        $product = Product::with('weightPrices')->findOrFail($id);

        return response()->json([
            'success' => true,
            'product' => [
                'id' => $product->id,
                'name' => $product->name,
                'item_code' => $product->item_code,
                'description' => $product->description,
                'pricing_type' => $product->pricing_type,
                'base_price' => (float) $product->base_price,
                'discount' => $product->discount,
                'image' => $product->image,
                'weight_options' => $product->pricing_type === 'weight'
                    ? $product->weightPrices->map(function ($wp) {
                        return [
                            'weight' => $wp->weight,
                            'price' => (float) $wp->price,
                            'original_price' => $wp->original_price ? (float) $wp->original_price : null,
                            'is_best_value' => $wp->is_best_value,
                        ];
                    })->toArray()
                    : null,
            ]
        ], 200);
    }

    public function storeWeightPrices(Request $request, $productId)
    {
        $request->validate([
            'weight_prices' => 'required|array',
            'weight_prices.*.weight' => 'required|string',
            'weight_prices.*.price' => 'required|numeric',
            'weight_prices.*.original_price' => 'nullable|numeric',
            'weight_prices.*.is_best_value' => 'boolean',
        ]);

        $product = Product::findOrFail($productId);
        $product->pricing_type = 'weight';
        $product->save();

        // Delete existing weight prices
        WeightPrice::where('product_id', $productId)->delete();

        // Create new weight prices
        foreach ($request->weight_prices as $index => $weightPrice) {
            WeightPrice::create([
                'product_id' => $productId,
                'weight' => $weightPrice['weight'],
                'price' => $weightPrice['price'],
                'original_price' => $weightPrice['original_price'] ?? null,
                'is_best_value' => $weightPrice['is_best_value'] ?? false,
                'sort_order' => $index,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Weight prices updated successfully'
        ], 200);
    }
}
```

### 4. API Routes

```php
// routes/api.php
Route::prefix('products')->group(function () {
    Route::get('/', [ProductController::class, 'index']);
    Route::get('/{id}', [ProductController::class, 'show']);
    Route::post('/{id}/weight-prices', [ProductController::class, 'storeWeightPrices']);
});
```

---

## 📄 Example JSON Response

```json
{
  "success": true,
  "products": [
    {
      "id": 1,
      "name": "Organic Tomato Seeds",
      "item_code": "SEED-TOM-001",
      "description": "High-yield tomato seeds",
      "pricing_type": "weight",
      "base_price": 100,
      "discount": null,
      "image": "https://example.com/images/tomato-seeds.jpg",
      "weight_options": [
        {
          "weight": "1kg",
          "price": 100,
          "original_price": null,
          "is_best_value": false
        },
        {
          "weight": "2kg",
          "price": 180,
          "original_price": 200,
          "is_best_value": false
        },
        {
          "weight": "3kg",
          "price": 250,
          "original_price": 300,
          "is_best_value": true
        }
      ]
    }
  ]
}
```

---

## 🎨 Frontend Usage (React)

### 1. Using WeightBasedProductCard

```tsx
import React from 'react';
import WeightBasedProductCard from './components/WeightBasedProductCard';

const ProductsPage = () => {
  // Example 1: Weight-based product (seeds, vegetables)
  const weightBasedProduct = {
    _id: "1",
    name: "Organic Tomato Seeds",
    itemCode: "SEED-TOM-001",
    basePrice: 100,
    image: "/images/tomato-seeds.jpg",
    type: "weight",
    weightOptions: [
      {
        weight: "1kg",
        price: 100,
        originalPrice: null,
        isBestValue: false
      },
      {
        weight: "2kg",
        price: 180,
        originalPrice: 200,
        isBestValue: false
      },
      {
        weight: "3kg",
        price: 250,
        originalPrice: 300,
        isBestValue: true
      }
    ]
  };

  // Example 2: Unit-based product (regular items)
  const unitBasedProduct = {
    _id: "2",
    name: "Gardening Tools Set",
    itemCode: "TOOL-SET-001",
    basePrice: 499,
    discount: 10,
    image: "/images/tools.jpg",
    type: "unit"
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <WeightBasedProductCard {...weightBasedProduct} />
      <WeightBasedProductCard {...unitBasedProduct} />
    </div>
  );
};

export default ProductsPage;
```

### 2. Fetching from API

```tsx
import { useEffect, useState } from 'react';
import WeightBasedProductCard from './components/WeightBasedProductCard';
import axios from 'axios';

const CategoryProductsPage = ({ categoryName }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
        const response = await axios.get(`${API_URL}/products`, {
          params: { category: categoryName }
        });

        setProducts(response.data.products);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [categoryName]);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {products.map(product => (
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
  );
};

export default CategoryProductsPage;
```

---

## 🛒 Cart Structure

When adding weight-based products to cart, the cart item structure includes:

```json
{
  "_id": "1",
  "cartItemId": "1-2kg",
  "productName": "Organic Tomato Seeds",
  "itemCode": "SEED-TOM-001",
  "price": 180,
  "originalPrice": 200,
  "discount": 10,
  "quantity": 2,
  "selectedWeight": "2kg",
  "image": "/images/tomato-seeds.jpg"
}
```

This means:
- 2 packets of 2kg each
- Total: 4kg at ₹180 per 2kg pack = ₹360

---

## 🎯 Key Features Explained

### 1. Weight Selection UI
- **3-column grid** for weight options
- **Visual selection** with checkmark
- **Best Value badge** for best deal
- **Discount calculation** shown automatically
- **Price per kg** shown for comparison

### 2. Dynamic Pricing
- **1kg**: Base price (₹100)
- **2kg**: ₹180 (10% discount = ₹20 saved)
- **3kg**: ₹250 (16.67% discount = ₹50 saved) + Best Value

### 3. Cart Integration
- **Unique cart item ID** for each weight selection
- User can add same product in different weights
- Each weight variant is tracked separately in cart

---

## 📝 Sample Data for Testing

```php
// In your database seeder
use App\Models\Product;
use App\Models\WeightPrice;

// Create weight-based product
$product = Product::create([
    'name' => 'Organic Tomato Seeds',
    'item_code' => 'SEED-TOM-001',
    'description' => 'High-yield tomato seeds for home gardening',
    'pricing_type' => 'weight',
    'base_price' => 100,
    'image' => 'images/tomato-seeds.jpg',
    'category_id' => 1,
]);

// Add weight options
WeightPrice::create([
    'product_id' => $product->id,
    'weight' => '1kg',
    'price' => 100,
    'original_price' => null,
    'is_best_value' => false,
    'sort_order' => 0,
]);

WeightPrice::create([
    'product_id' => $product->id,
    'weight' => '2kg',
    'price' => 180,
    'original_price' => 200,
    'is_best_value' => false,
    'sort_order' => 1,
]);

WeightPrice::create([
    'product_id' => $product->id,
    'weight' => '3kg',
    'price' => 250,
    'original_price' => 300,
    'is_best_value' => true,
    'sort_order' => 2,
]);
```

---

## 🚀 Setup Instructions

### Backend (Laravel)
1. Run migration: `php artisan migrate`
2. Add products with `pricing_type = 'weight'`
3. Add weight prices using the API or seeder
4. Test API: `GET /api/products`

### Frontend (React)
1. Copy `WeightSelector.tsx` to your components folder
2. Copy `WeightBasedProductCard.tsx` to your components folder
3. Import and use in your product listing page
4. Fetch products from your API

---

## ✅ Benefits
- ✅ **Better UX**: Clear weight selection
- ✅ **Higher Sales**: Bulk discounts encourage larger purchases
- ✅ **Professional**: Beautiful, animated UI
- ✅ **Flexible**: Works with both weight-based and unit products
- ✅ **Cart-Friendly**: Proper cart management for weight variants

---

## 🎨 Customization

### Change Currency
```tsx
<WeightSelector
  weights={weightOptions}
  selectedWeight={selectedWeight?.weight}
  onWeightSelect={handleWeightSelect}
  currency="$" // Change from ₹ to $
/>
```

### Add More Weight Options
```tsx
weightOptions: [
  { weight: "500g", price: 60, originalPrice: null },
  { weight: "1kg", price: 100, originalPrice: null },
  { weight: "2kg", price: 180, originalPrice: 200 },
  { weight: "5kg", price: 400, originalPrice: 500, isBestValue: true },
]
```

---

## 📞 Support
For issues or questions, refer to the component files:
- `WeightSelector.tsx` - Weight selection UI
- `WeightBasedProductCard.tsx` - Product card with weight support
