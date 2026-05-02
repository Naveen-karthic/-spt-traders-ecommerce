const mongoose = require('mongoose');
const Product = require('../src/models/Product');
const Category = require('../src/models/Category');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/spt-traders';

// Sample grocery products
const groceryProducts = [
  {
    productName: 'Fresh Tomato',
    itemCode: 'GROC001',
    price: 40,
    discount: 5,
    type: 'weight',
    description: 'Fresh red tomatoes from local farms'
  },
  {
    productName: 'Onion',
    itemCode: 'GROC002',
    price: 35,
    discount: 0,
    type: 'weight',
    description: 'Fresh onions for cooking'
  },
  {
    productName: 'Potato',
    itemCode: 'GROC003',
    price: 30,
    discount: 0,
    type: 'weight',
    description: 'Fresh potatoes'
  },
  {
    productName: 'Green Chilli',
    itemCode: 'GROC004',
    price: 60,
    discount: 0,
    type: 'weight',
    description: 'Spicy green chillies'
  },
  {
    productName: 'Rice (1kg)',
    itemCode: 'GROC005',
    price: 80,
    discount: 10,
    type: 'unit',
    description: 'Premium quality rice'
  },
  {
    productName: 'Toor Dal (1kg)',
    itemCode: 'GROC006',
    price: 120,
    discount: 5,
    type: 'unit',
    description: 'Fresh toor dal'
  },
  {
    productName: 'Sunflower Oil (1L)',
    itemCode: 'GROC007',
    price: 150,
    discount: 0,
    type: 'unit',
    description: 'Pure sunflower cooking oil'
  },
  {
    productName: 'Milk (1L)',
    itemCode: 'GROC008',
    price: 60,
    discount: 0,
    type: 'unit',
    description: 'Fresh pure milk'
  },
  {
    productName: 'Butter (100g)',
    itemCode: 'GROC009',
    price: 55,
    discount: 0,
    type: 'unit',
    description: 'Creamy butter'
  },
  {
    productName: 'Bread',
    itemCode: 'GROC010',
    price: 40,
    discount: 0,
    type: 'unit',
    description: 'Fresh bread'
  }
];

// Sample fertilizer products
const fertilizerProducts = [
  {
    productName: 'Urea 45kg',
    itemCode: 'FERT001',
    price: 270,
    discount: 0,
    type: 'unit',
    description: 'High nitrogen fertilizer'
  },
  {
    productName: 'DAP 50kg',
    itemCode: 'FERT002',
    price: 1350,
    discount: 5,
    type: 'unit',
    description: 'Di-ammonium phosphate'
  },
  {
    productName: 'NPK 19:19:19 50kg',
    itemCode: 'FERT003',
    price: 1500,
    discount: 0,
    type: 'unit',
    description: 'Balanced NPK fertilizer'
  },
  {
    productName: 'Potash 50kg',
    itemCode: 'FERT004',
    price: 900,
    discount: 0,
    type: 'unit',
    description: 'Potassium fertilizer'
  },
  {
    productName: 'Organic Manure 50kg',
    itemCode: 'FERT005',
    price: 400,
    discount: 0,
    type: 'unit',
    description: '100% organic manure'
  },
  {
    productName: 'Zinc Sulphate 10kg',
    itemCode: 'FERT006',
    price: 650,
    discount: 0,
    type: 'unit',
    description: 'Zinc micronutrient'
  },
  {
    productName: 'Bio Fertilizer 5kg',
    itemCode: 'FERT007',
    price: 350,
    discount: 10,
    type: 'unit',
    description: 'Microorganism-based fertilizer'
  },
  {
    productName: 'Calcium Ammonium Nitrate 50kg',
    itemCode: 'FERT008',
    price: 1100,
    discount: 0,
    type: 'unit',
    description: 'Nitrogen fertilizer'
  },
  {
    productName: 'Single Super Phosphate 50kg',
    itemCode: 'FERT009',
    price: 750,
    discount: 0,
    type: 'unit',
    description: 'Phosphorus rich fertilizer'
  },
  {
    productName: 'Micronutrient Mix 10kg',
    itemCode: 'FERT010',
    price: 850,
    discount: 5,
    type: 'unit',
    description: 'Complete micronutrient mix'
  }
];

async function addSampleProducts() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // First, add categories
    console.log('Adding categories...');
    const categories = await Category.insertMany([
      { itemName: 'Vegetables', description: 'Fresh vegetables' },
      { itemName: 'Fruits', description: 'Fresh fruits' },
      { itemName: 'Dairy', description: 'Dairy products' },
      { itemName: 'Grains', description: 'Rice, dal, and other grains' },
      { itemName: 'Fertilizers', description: 'All types of fertilizers' }
    ]);
    console.log(`✅ Added ${categories.length} categories\n`);

    // Clear existing products
    console.log('Clearing existing products...');
    await Product.deleteMany({});
    console.log('Products cleared\n');

    // Get category IDs
    const vegetableCat = categories.find(c => c.itemName === 'Vegetables')._id;
    const dairyCat = categories.find(c => c.itemName === 'Dairy')._id;
    const grainsCat = categories.find(c => c.itemName === 'Grains')._id;
    const fertilizerCat = categories.find(c => c.itemName === 'Fertilizers')._id;

    // Add grocery products with categories
    console.log('Adding grocery products...');
    const groceryItems = [
      { ...groceryProducts[0], itemMasterId: vegetableCat },
      { ...groceryProducts[1], itemMasterId: vegetableCat },
      { ...groceryProducts[2], itemMasterId: vegetableCat },
      { ...groceryProducts[3], itemMasterId: vegetableCat },
      { ...groceryProducts[4], itemMasterId: grainsCat },
      { ...groceryProducts[5], itemMasterId: grainsCat },
      { ...groceryProducts[6], itemMasterId: grainsCat },
      { ...groceryProducts[7], itemMasterId: dairyCat },
      { ...groceryProducts[8], itemMasterId: dairyCat },
      { ...groceryProducts[9], itemMasterId: dairyCat }
    ];

    const addedGrocery = await Product.insertMany(groceryItems);
    console.log(`✅ Added ${addedGrocery.length} grocery products:\n`);
    addedGrocery.forEach(p => console.log(`   - ${p.productName} (₹${p.price})`));

    console.log('\n');

    // Add fertilizer products
    console.log('Adding fertilizer products...');
    const fertilizerItems = fertilizerProducts.map(fp => ({
      ...fp,
      itemMasterId: fertilizerCat
    }));

    const addedFertilizer = await Product.insertMany(fertilizerItems);
    console.log(`✅ Added ${addedFertilizer.length} fertilizer products:\n`);
    addedFertilizer.forEach(p => console.log(`   - ${p.productName} (₹${p.price})`));

    console.log('\n✅ Successfully added all sample products!');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
}

addSampleProducts();
