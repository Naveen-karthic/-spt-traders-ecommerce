const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/spt-traders')
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

const Cart = require('./src/models/Cart');
const Product = require('./src/models/Product');

async function checkCart() {
  try {
    // Check if there are any cart items
    const allCartItems = await Cart.find({});
    console.log('\n📦 Total cart items in database:', allCartItems.length);

    if (allCartItems.length > 0) {
      console.log('\nCart items:');
      for (let item of allCartItems) {
        console.log('\n-------------------');
        console.log('ID:', item._id);
        console.log('User ID:', item.userId);
        console.log('Product ID:', item.productId);
        console.log('Quantity:', item.quantity);
        console.log('Price:', item.price);
      }
    } else {
      console.log('❌ No cart items found in database!');
    }

    // Check if there are any products
    const products = await Product.find({}).limit(3);
    console.log('\n\n📦 Sample Products:');
    console.log('Total products:', await Product.countDocuments());
    if (products.length > 0) {
      products.forEach(p => {
        console.log(`- ${p.productName} (ID: ${p._id}, Price: ${p.price})`);
      });
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkCart();
