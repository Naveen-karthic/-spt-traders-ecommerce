/**
 * Fix Duplicate Phone Numbers
 * Removes users with duplicate phone numbers, keeping the first one
 * Run: node scripts/fix-duplicate-phones.js
 */

const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/spt-traders';

async function fixDuplicates() {
  try {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║         FIX DUPLICATE PHONE NUMBERS                          ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to database\n');

    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));

    console.log('═'.repeat(80));
    console.log('STEP 1: Finding all users');
    console.log('═'.repeat(80));

    const allUsers = await User.find({});
    console.log(`\nTotal users: ${allUsers.length}\n`);

    console.log('═'.repeat(80));
    console.log('STEP 2: Finding duplicate phone numbers');
    console.log('═'.repeat(80));

    // Group by phone number
    const phoneMap = {};
    const duplicates = [];

    allUsers.forEach(user => {
      const phone = user.phoneNumber;
      if (!phoneMap[phone]) {
        phoneMap[phone] = [];
      }
      phoneMap[phone].push(user);
    });

    // Find duplicates
    for (const phone in phoneMap) {
      if (phoneMap[phone].length > 1) {
        duplicates.push({
          phone: phone,
          users: phoneMap[phone],
          count: phoneMap[phone].length
        });
      }
    }

    if (duplicates.length === 0) {
      console.log('\n✅ No duplicate phone numbers found!\n');
      process.exit(0);
    }

    console.log(`\n⚠️  Found ${duplicates.length} phone number(s) with duplicates:\n`);

    duplicates.forEach((dup, index) => {
      console.log(`${index + 1}. Phone: ${dup.phone} (${dup.count} users)\n`);

      dup.users.forEach((user, i) => {
        console.log(`   ${i + 1}. ${user.name}`);
        console.log(`      Email: ${user.email}`);
        console.log(`      ID: ${user._id}`);
        console.log(`      Created: ${user.createdAt}`);
        console.log('');
      });
    });

    console.log('═'.repeat(80));
    console.log('STEP 3: Removing duplicates (keeping first user)');
    console.log('═'.repeat(80));

    let totalDeleted = 0;

    for (const dup of duplicates) {
      console.log(`\nProcessing phone: ${dup.phone}`);

      // Keep first user, delete rest
      const usersToDelete = dup.users.slice(1);

      for (const user of usersToDelete) {
        console.log(`  ❌ Deleting: ${user.name} (${user.email})`);
        await User.findByIdAndDelete(user._id);
        totalDeleted++;
      }

      console.log(`  ✅ Kept: ${dup.users[0].name} (${dup.users[0].email})`);
    }

    console.log(`\n✅ Total duplicates removed: ${totalDeleted}\n`);

    console.log('═'.repeat(80));
    console.log('STEP 4: Verifying cleanup');
    console.log('═'.repeat(80));

    const remainingUsers = await User.find({});
    console.log(`\nRemaining users: ${remainingUsers.length}\n`);

    remainingUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} - ${user.phoneNumber}`);
      console.log(`   Email: ${user.email}\n`);
    });

    console.log('═'.repeat(80));
    console.log('✅ CLEANUP COMPLETE!');
    console.log('═'.repeat(80));

    console.log('\n✨ All duplicate phone numbers have been removed!');
    console.log('\n📝 You can now login with these phone numbers:\n');

    remainingUsers.forEach((user) => {
      console.log(`   📱 ${user.phoneNumber}`);
    });

    console.log('\n🎯 Try logging in with: 9360120292');
    console.log('\n1. Go to: http://localhost:5173/login');
    console.log('2. Enter: 9360120292');
    console.log('3. Click "Send OTP"');
    console.log('4. Enter the OTP shown\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\nStack trace:', error.stack);
    process.exit(1);
  }
}

fixDuplicates();
