/**
 * Script to manually register a user for testing
 * Run: node scripts/register-user.js
 */

const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/spt-traders';

async function registerUser() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    // Define User model
    const userSchema = new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      phoneNumber: { type: String, required: true, unique: true },
      role: { type: String, enum: ['user', 'admin'], default: 'user' }
    }, { timestamps: true });

    const User = mongoose.model('User', userSchema);

    // Test user data
    const testUser = {
      name: 'Test User',
      email: 'test@spttraders.com',
      phoneNumber: '9360120292'
    };

    console.log('Attempting to register user:');
    console.log(`  Name:    ${testUser.name}`);
    console.log(`  Email:   ${testUser.email}`);
    console.log(`  Phone:   ${testUser.phoneNumber}\n`);

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { email: testUser.email },
        { phoneNumber: testUser.phoneNumber }
      ]
    });

    if (existingUser) {
      console.log('⚠️  User already exists!');
      console.log(`  Found by: ${existingUser.email === testUser.email ? 'Email' : 'Phone Number'}`);
      console.log(`  Name: ${existingUser.name}`);
      console.log(`  Email: ${existingUser.email}`);
      console.log(`  Phone: ${existingUser.phoneNumber}`);
      console.log(`  Created: ${existingUser.createdAt}\n`);
      console.log('This user can login with phone number:', existingUser.phoneNumber);
    } else {
      // Create new user
      console.log('Creating new user...');
      const user = new User(testUser);
      await user.save();

      console.log('✅ User registered successfully!');
      console.log(`  ID:      ${user._id}`);
      console.log(`  Name:    ${user.name}`);
      console.log(`  Email:   ${user.email}`);
      console.log(`  Phone:   ${user.phoneNumber}`);
      console.log(`  Role:    ${user.role}`);
      console.log(`  Created: ${user.createdAt}\n`);
      console.log('You can now login with phone number:', user.phoneNumber);
    }

    console.log('\nGo to http://localhost:5173/login');
    console.log('Enter phone number: 9360120292');
    console.log('Click "Send OTP" to get your login code\n');

    process.exit(0);
  } catch (error) {
    if (error.code === 11000) {
      console.error('\n❌ Duplicate key error!');
      console.error('A user with this email or phone number already exists.\n');
      console.error('Run: node scripts/check-users.js');
      console.error('To see all registered users.\n');
    } else {
      console.error('\n❌ Error:', error.message);
    }
    process.exit(1);
  }
}

registerUser();
