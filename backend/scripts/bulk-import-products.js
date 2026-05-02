/**
 * BULK PRODUCT IMPORT SCRIPT
 *
 * Usage:
 * 1. Create a JSON file with your products (see products-example.json)
 * 2. Run: node scripts/bulk-import-products.js path/to/your-products.json
 *
 * JSON Format:
 * [
 *   {
 *     "productName": "Tomato",
 *     "itemCode": "VEG001",
 *     "price": 40,
 *     "discount": 0,
 *     "type": "weight",
 *     "description": "Fresh tomatoes"
 *   },
 *   ...
 * ]
 */

const mongoose = require('../src/db/connection');
const Product = require('../src/models/Product');
const fs = require('fs');

// Get JSON file path from command line
const jsonFilePath = process.argv[2];

if (!jsonFilePath) {
  console.error('❌ Error: Please provide JSON file path');
  console.log('Usage: node bulk-import-products.js path/to/products.json');
  process.exit(1);
}

// Import products function
async function bulkImportProducts() {
  try {
    // Connect to MongoDB
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connection;
    console.log('✅ Connected to MongoDB');

    // Read JSON file
    console.log(`📖 Reading products from ${jsonFilePath}...`);
    const jsonData = fs.readFileSync(jsonFilePath, 'utf8');
    const products = JSON.parse(jsonData);

    console.log(`📦 Found ${products.length} products to import`);

    let successCount = 0;
    let duplicateCount = 0;
    let errorCount = 0;
    const errors = [];

    // Process each product
    for (let i = 0; i < products.length; i++) {
      const productData = products[i];

      try {
        // Check if product with same itemCode already exists
        const existing = await Product.findOne({ itemCode: productData.itemCode });

        if (existing) {
          console.log(`⚠️  Duplicate: ${productData.itemCode} - ${productData.productName}`);
          duplicateCount++;
          continue;
        }

        // Create new product
        const product = new Product({
          productName: productData.productName,
          itemCode: productData.itemCode,
          price: parseFloat(productData.price) || 0,
          discount: parseFloat(productData.discount) || 0,
          itemMasterId: productData.itemMasterId || null,
          type: productData.type || 'unit',
          description: productData.description || ''
        });

        await product.save();

        // Show progress for every 100 products
        if ((i + 1) % 100 === 0) {
          console.log(`✅ Processed ${i + 1}/${products.length} products...`);
        }

        successCount++;

      } catch (err) {
        console.error(`❌ Error importing ${productData.itemCode}:`, err.message);
        errorCount++;
        errors.push({
          itemCode: productData.itemCode,
          error: err.message
        });
      }
    }

    // Print summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 IMPORT SUMMARY');
    console.log('='.repeat(50));
    console.log(`Total Products:     ${products.length}`);
    console.log(`✅ Successfully Imported: ${successCount}`);
    console.log(`⚠️  Duplicates Skipped:  ${duplicateCount}`);
    console.log(`❌ Errors:            ${errorCount}`);
    console.log('='.repeat(50));

    if (errors.length > 0) {
      console.log('\n❌ Errors Details:');
      errors.forEach(err => {
        console.log(`  - ${err.itemCode}: ${err.error}`);
      });
    }

    // Close connection
    await mongoose.connection.close();
    console.log('\n✅ Import completed!');
    process.exit(0);

  } catch (err) {
    console.error('❌ Fatal Error:', err);
    process.exit(1);
  }
}

// Run the import
bulkImportProducts();
