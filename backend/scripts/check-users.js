/**
 * Script to check and display all users in the database
 * Run: node scripts/check-users.js
 */

const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/spt-traders';

async function checkUsers() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));

    console.log('Fetching all users...\n');
    const users = await User.find({}).sort({ createdAt: -1 });

    if (users.length === 0) {
      console.log('❌ No users found in database!\n');
      console.log('You need to register a user first at: http://localhost:5173/signup\n');
    } else {
      console.log(`Found ${users.length} user(s):\n`);
      console.log('═'.repeat(80));

      users.forEach((user, index) => {
        console.log(`User #${index + 1}:`);
        console.log(`  ID:        ${user._id}`);
        console.log(`  Name:      ${user.name}`);
        console.log(`  Email:     ${user.email}`);
        console.log(`  Phone:     ${user.phoneNumber}`);
        console.log(`  Role:      ${user.role}`);
        console.log(`  Created:   ${user.createdAt}`);
        console.log('─'.repeat(80));
      });

      // Check for phone number specifically
      const phoneToFind = '9360120292';
      console.log(`\nSearching for phone number: ${phoneToFind}`);
      const userByPhone = await User.findOne({ phoneNumber: phoneToFind });

      if (userByPhone) {
        console.log('✓ User found with this phone number!');
        console.log(`  Name: ${userByPhone.name}`);
        console.log(`  Email: ${userByPhone.email}`);
      } else {
        console.log(`❌ No user found with phone number: ${phoneToFind}`);
        console.log('\nThis phone number is not registered. Please:\n');
        console.log('1. Go to http://localhost:5173/signup');
        console.log('2. Register with this phone number: 9360120292');
        console.log('3. Then try logging in again.\n');
      }
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkUsers();
