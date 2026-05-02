const mongoose = require('mongoose');
const FertilizerCategory = require('../src/models/FertilizerCategory');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/spt-traders';

// Sample fertilizer categories
const fertilizerCategories = [
  {
    categoryName: 'Urea',
    description: 'High nitrogen fertilizer for plant growth'
  },
  {
    categoryName: 'DAP',
    description: 'Di-ammonium phosphate for root development'
  },
  {
    categoryName: 'NPK Fertilizers',
    description: 'Balanced nitrogen, phosphorus, potassium fertilizer'
  },
  {
    categoryName: 'Potash',
    description: 'Potassium fertilizer for disease resistance'
  },
  {
    categoryName: 'Organic Manure',
    description: 'Natural organic fertilizers'
  },
  {
    categoryName: 'Micronutrients',
    description: 'Essential trace minerals for plants'
  },
  {
    categoryName: 'Bio Fertilizers',
    description: 'Microorganism-based natural fertilizers'
  },
  {
    categoryName: 'Calcium Ammonium Nitrate',
    description: 'Nitrogen and calcium fertilizer'
  },
  {
    categoryName: 'Single Super Phosphate',
    description: 'Phosphorus rich fertilizer'
  },
  {
    categoryName: 'Zinc Sulphate',
    description: 'Zinc micronutrient fertilizer'
  }
];

async function addFertilizerCategories() {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing categories (optional - remove if you want to keep existing)
    console.log('Clearing existing fertilizer categories...');
    await FertilizerCategory.deleteMany({});

    // Add new fertilizer categories
    console.log('Adding fertilizer categories...');
    const addedCategories = await FertilizerCategory.insertMany(fertilizerCategories);
    console.log(`Successfully added ${addedCategories.length} fertilizer categories:`);
    addedCategories.forEach(cat => {
      console.log(`  - ${cat.categoryName}`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    // Close connection
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
}

// Run the script
addFertilizerCategories();
