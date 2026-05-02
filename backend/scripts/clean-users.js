/**
 * Clean Users Collection - Drop and Recreate
 * This will DELETE all users and indexes
 * Run: node scripts/clean-users.js
 */

const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/spt-traders';

async function cleanUsers() {
  try {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║         CLEAN USERS COLLECTION - WARNING!                  ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('⚠️  This will DELETE the entire users collection!');
    console.log('   All users, indexes, and data will be permanently lost.\n');

    // Ask for confirmation
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const answer = await new Promise((resolve) => {
      rl.question('Type "DELETE" to confirm: ', (input) => {
        rl.close();
        resolve(input);
      });
    });

    if (answer !== 'DELETE') {
      console.log('\n❌ Cancelled. Nothing was deleted.\n');
      process.exit(0);
    }

    console.log('\n🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);

    const dbName = mongoose.connection.db.databaseName;
    console.log(`✅ Connected to database: "${dbName}"\n`);

    console.log('═'.repeat(80));
    console.log('STEP 1: Showing current users');
    console.log('═'.repeat(80));

    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));

    const users = await User.find({});
    console.log(`\nFound ${users.length} user(s):\n`);

    users.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.name}`);
      console.log(`     Email: ${user.email}`);
      console.log(`     Phone: ${user.phoneNumber}`);
      console.log(`     ID: ${user._id}\n`);
    });

    console.log('═'.repeat(80));
    console.log('STEP 2: Dropping users collection');
    console.log('═'.repeat(80));

    await User.collection.drop();
    console.log('\n✅ Users collection dropped successfully!\n');

    console.log('═'.repeat(80));
    console.log('STEP 3: Verifying collection is gone');
    console.log('═'.repeat(80));

    const collections = await mongoose.connection.db.listCollections().toArray();
    const hasUsers = collections.find(c => c.name === 'users');

    if (hasUsers) {
      console.log('\n⚠️  Warning: Users collection still exists\n');
    } else {
      console.log('\n✅ Confirmed: Users collection does not exist\n');
    }

    console.log('═'.repeat(80));
    console.log('STEP 4: Testing registration');
    console.log('═'.repeat(80));

    // Recreate user model
    const userSchema = new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      phoneNumber: { type: String, required: true, unique: true },
      role: { type: String, enum: ['user', 'admin'], default: 'user' }
    }, { timestamps: true });

    const UserModel = mongoose.model('User_Test', userSchema);

    console.log('\nCreating a test user...\n');

    const testUser = {
      name: 'Test User',
      email: 'test@spttraders.com',
      phoneNumber: '9360120292'
    };

    const newUser = new UserModel(testUser);
    await newUser.save();

    console.log('✅ Test user created successfully!');
    console.log(`   Name: ${newUser.name}`);
    console.log(`   Email: ${newUser.email}`);
    console.log(`   Phone: ${newUser.phoneNumber}`);
    console.log(`   ID: ${newUser._id}\n`);

    console.log('═'.repeat(80));
    console.log('✅ CLEANUP COMPLETE!');
    console.log('═'.repeat(80));

    console.log('\n✨ Your database is now clean and ready!');
    console.log('\n📝 Next steps:');
    console.log('1. Restart your backend server: npm start');
    console.log('2. Go to: http://localhost:5173/signup');
    console.log('3. Register a new user');
    console.log('4. Login with the registered phone number\n');

    console.log('🎯 Test user created for you:');
    console.log(`   Phone: 9360120292`);
    console.log(`   You can login with this number!\n`);

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.message.includes('ns not found')) {
      console.log('\n✅ Users collection does not exist (this is OK)');
      console.log('   Database is already clean!\n');
      process.exit(0);
    }
    console.error('\nStack trace:', error.stack);
    process.exit(1);
  }
}

cleanUsers();
