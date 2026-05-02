/**
 * Migration script to add unique index to phoneNumber field
 * Run this script: node scripts/migrate-phone-unique.js
 */

const mongoose = require('mongoose');

// MongoDB connection string
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/spt-traders';

async function migrate() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('Checking existing users...');
    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
    const users = await User.find({});

    console.log(`Found ${users.length} users`);

    // Check for duplicate phone numbers
    const phoneNumbers = {};
    const duplicates = [];

    for (const user of users) {
      if (user.phoneNumber) {
        if (phoneNumbers[user.phoneNumber]) {
          duplicates.push({
            _id: user._id,
            email: user.email,
            phoneNumber: user.phoneNumber,
            duplicateOf: phoneNumbers[user.phoneNumber]
          });
        } else {
          phoneNumbers[user.phoneNumber] = user._id;
        }
      }
    }

    if (duplicates.length > 0) {
      console.log('\n⚠️  Found duplicate phone numbers:');
      duplicates.forEach(dup => {
        console.log(`  - Phone: ${dup.phoneNumber}, Email: ${dup.email}`);
      });

      console.log('\nRemoving duplicates (keeping first occurrence)...');

      for (const dup of duplicates) {
        await User.findByIdAndDelete(dup._id);
        console.log(`  ✓ Deleted duplicate user: ${dup.email}`);
      }
    }

    // Create unique index
    console.log('\nCreating unique index on phoneNumber field...');
    await User.collection.createIndex({ phoneNumber: 1 }, { unique: true });
    console.log('✓ Unique index created successfully');

    console.log('\n✅ Migration completed successfully!');
    console.log('Please restart your backend server.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
