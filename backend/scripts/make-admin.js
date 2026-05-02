const mongoose = require('mongoose');
const User = require('../src/models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/spt-traders';

async function makeAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Find the user
    const email = 'naveenkarthick423@gmail.com';
    console.log(`Looking for user: ${email}...`);

    const user = await User.findOne({ email });

    if (!user) {
      console.log('❌ User not found!');
      return;
    }

    console.log(`Found user: ${user.name}`);
    console.log(`Current role: ${user.role}`);

    // Update to admin
    user.role = 'admin';
    await user.save();

    console.log(`\n✅ SUCCESS! User role updated to: ${user.role}`);
    console.log(`\nUser Details:`);
    console.log(`  Name: ${user.name}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Phone: ${user.phoneNumber}`);
    console.log(`  Role: ${user.role}`);
    console.log(`\nYou now have access to all admin features!`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
}

makeAdmin();
