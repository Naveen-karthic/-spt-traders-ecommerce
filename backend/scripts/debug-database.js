/**
 * Comprehensive Database Debug Script
 * Run: node scripts/debug-database.js
 */

const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/spt-traders';

async function debugDatabase() {
  try {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║         SPT TRADERS - DATABASE DEBUG TOOL                   ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);

    // Get the database name
    const dbName = mongoose.connection.db.databaseName;
    console.log(`✅ Connected to database: "${dbName}"\n`);

    console.log('═'.repeat(80));
    console.log('1. CHECKING ALL COLLECTIONS');
    console.log('═'.repeat(80));

    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`Found ${collections.length} collection(s):\n`);

    collections.forEach(col => {
      console.log(`  📁 ${col.name}`);
    });

    if (collections.length === 0) {
      console.log('\n⚠️  No collections found! Database is completely empty.\n');
    }

    console.log('\n' + '═'.repeat(80));
    console.log('2. CHECKING USERS COLLECTION');
    console.log('═'.repeat(80));

    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));

    // Count all users
    const userCount = await User.countDocuments();
    console.log(`\nTotal users in database: ${userCount}\n`);

    if (userCount === 0) {
      console.log('✅ Users collection is EMPTY (no users found)\n');
    } else {
      console.log('Users found:\n');
      const users = await User.find({});
      users.forEach((user, index) => {
        console.log(`  ${index + 1}. ${user.name} (${user.email}) - ${user.phoneNumber}`);
        console.log(`     ID: ${user._id}`);
        console.log(`     Created: ${user.createdAt}\n`);
      });
    }

    console.log('═'.repeat(80));
    console.log('3. CHECKING INDEXES ON USERS COLLECTION');
    console.log('═'.repeat(80));

    const indexes = await User.collection.indexes();
    console.log(`\nFound ${indexes.length} index(es):\n`);

    indexes.forEach((index, i) => {
      console.log(`  Index #${i + 1}:`);
      console.log(`    Name: ${index.name}`);
      console.log(`    Keys: ${JSON.stringify(index.key)}`);
      if (index.unique) console.log(`    Unique: ✅`);
      console.log('');
    });

    console.log('═'.repeat(80));
    console.log('4. CHECKING FOR SPECIFIC EMAIL');
    console.log('═'.repeat(80));

    // Check for common test emails
    const testEmails = [
      'test@spttraders.com',
      'test@example.com',
      'admin@spttraders.com'
    ];

    for (const email of testEmails) {
      const user = await User.findOne({ email });
      if (user) {
        console.log(`✅ Found user: ${email}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Phone: ${user.phoneNumber}`);
        console.log(`   ID: ${user._id}\n`);
      } else {
        console.log(`❌ No user found: ${email}\n`);
      }
    }

    console.log('═'.repeat(80));
    console.log('5. TESTING DUPLICATE INDEX ISSUE');
    console.log('═'.repeat(80));

    // Try to find a user with email that might have orphaned index
    const userEmail = 'test@spttraders.com';
    console.log(`\nAttempting to find user: ${userEmail}`);
    const existingUser = await User.findOne({ email: userEmail });

    if (existingUser) {
      console.log('✅ User exists in database');
    } else {
      console.log('❌ User does NOT exist in database');
      console.log('\n⚠️  If you get "email already exists" error, you have orphaned indexes!');
      console.log('\n🔧 SOLUTION: Drop and recreate the users collection');
      console.log('\nRun these commands in mongosh or MongoDB Compass:\n');

      console.log(`use ${dbName}`);
      console.log('db.users.drop()');
      console.log('\nThen restart your backend server.\n');
    }

    console.log('═'.repeat(80));
    console.log('6. CHECKING FOR ORPHANED INDEX DATA');
    console.log('═'.repeat(80));

    // Check if there's an email index that might have stale data
    const emailIndex = indexes.find(idx => idx.key && idx.key.email);
    if (emailIndex) {
      console.log('\n✅ Email index exists');
      console.log(`   Name: ${emailIndex.name}`);
      console.log(`   Unique: ${emailIndex.unique ? 'Yes' : 'No'}`);

      // Try to query using the index directly
      try {
        const indexedUsers = await User.collection.find({}).hint(emailIndex.name).limit(1).toArray();
        if (indexedUsers.length > 0) {
          console.log(`   ✅ Index is working, found ${indexedUsers.length} user(s)`);
        }
      } catch (err) {
        console.log(`   ⚠️  Index query error: ${err.message}`);
      }
    } else {
      console.log('\n❌ No email index found');
    }

    console.log('\n' + '═'.repeat(80));
    console.log('7. RECOMMENDATIONS');
    console.log('═'.repeat(80));

    if (userCount === 0) {
      console.log('\n✅ SOLUTION: Your users collection is empty.');
      console.log('\nThe "email already exists" error is likely caused by:');
      console.log('1. Orphaned/stale indexes');
      console.log('2. MongoDB cached data');
      console.log('3. Wrong database connection');
      console.log('\n🔧 FIX: Drop the users collection and restart:\n');

      console.log('   Option A - Via mongosh:');
      console.log(`   mongosh "${MONGO_URI}"`);
      console.log(`   use ${dbName}`);
      console.log('   db.users.drop()');
      console.log('   exit\n');

      console.log('   Option B - Via MongoDB Compass:');
      console.log('   1. Open MongoDB Compass');
      console.log(`   2. Connect to: ${dbName}`);
      console.log('   3. Find "users" collection');
      console.log('   4. Drop collection\n');

      console.log('   Option C - Automated fix:');
      console.log('   node backend/scripts/clean-users.js\n');
    } else {
      console.log('\n✅ You have users in the database.');
      console.log('   Try logging in with one of the email addresses shown above.\n');
    }

    console.log('═'.repeat(80));
    console.log('8. CONNECTION DETAILS');
    console.log('═'.repeat(80));
    console.log(`\nDatabase Name: ${dbName}`);
    console.log(`Connection String: ${MONGO_URI}`);
    console.log(`Host: ${mongoose.connection.host}`);
    console.log(`Port: ${mongoose.connection.port}\n`);

    console.log('═'.repeat(80));
    console.log('✅ Debug complete!');
    console.log('═'.repeat(80) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\nStack trace:', error.stack);
    process.exit(1);
  }
}

debugDatabase();
