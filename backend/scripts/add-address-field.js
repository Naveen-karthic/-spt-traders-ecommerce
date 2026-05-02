/**
 * MIGRATION SCRIPT: Add customerAddress field to existing bills
 *
 * This script adds the missing customerAddress field to all existing bills
 * Run: node scripts/add-address-field.js
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Bill = require('../src/models/Bill');

dotenv.config();

async function addAddressField() {
  try {
    // Connect to MongoDB
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/spt-traders");
    console.log('✅ Connected to MongoDB');

    // Find all bills that don't have customerAddress field
    const billsWithoutAddress = await Bill.find({ customerAddress: { $exists: false } });

    console.log(`📊 Found ${billsWithoutAddress.length} bills without address field`);

    if (billsWithoutAddress.length === 0) {
      console.log('✅ All bills already have customerAddress field');
      await mongoose.connection.close();
      process.exit(0);
    }

    // Update each bill using updateOne to bypass validation
    let updateCount = 0;
    for (const bill of billsWithoutAddress) {
      await Bill.updateOne(
        { _id: bill._id },
        { $set: { customerAddress: '' } }
      );
      updateCount++;

      if (updateCount % 100 === 0) {
        console.log(`✅ Updated ${updateCount}/${billsWithoutAddress.length} bills...`);
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 MIGRATION SUMMARY');
    console.log('='.repeat(50));
    console.log(`Total Bills Updated: ${updateCount}`);
    console.log('='.repeat(50));
    console.log('\n✅ Migration completed!');

    await mongoose.connection.close();
    process.exit(0);

  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
}

// Run the migration
addAddressField();
