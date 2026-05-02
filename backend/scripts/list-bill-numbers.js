/**
 * List all bill numbers in the database
 * Run: node scripts/list-bill-numbers.js
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Bill = require('../src/models/Bill');

dotenv.config();

async function listBillNumbers() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/spt-traders");
    console.log('✅ Connected to MongoDB\n');

    // Find all bills and show their numbers
    const bills = await Bill.find({}, { billNumber: 1, billType: 1, createdAt: 1 })
      .sort({ createdAt: -1 });

    console.log('='.repeat(70));
    console.log('📊 EXISTING BILL NUMBERS');
    console.log('='.repeat(70));

    if (bills.length === 0) {
      console.log('No bills found in database');
    } else {
      // Group by bill type
      const grouped = {};
      bills.forEach(bill => {
        if (!grouped[bill.billType]) {
          grouped[bill.billType] = [];
        }
        grouped[bill.billType].push(bill);
      });

      // Display grouped bills
      Object.keys(grouped).forEach(type => {
        console.log(`\n${type.toUpperCase()} Bills:`);
        console.log('-'.repeat(70));
        grouped[type].forEach(bill => {
          const date = new Date(bill.createdAt).toLocaleDateString('en-IN');
          console.log(`  ${bill.billNumber} - ${date}`);
        });
      });

      console.log('\n' + '='.repeat(70));
      console.log(`Total Bills: ${bills.length}`);
      console.log('='.repeat(70));

      // Check for potential duplicates
      const billNumbers = bills.map(b => b.billNumber);
      const uniqueNumbers = [...new Set(billNumbers)];
      if (billNumbers.length !== uniqueNumbers.length) {
        console.log('\n⚠️  WARNING: Duplicate bill numbers detected!');
      }
    }

    await mongoose.connection.close();
    process.exit(0);

  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
}

listBillNumbers();
