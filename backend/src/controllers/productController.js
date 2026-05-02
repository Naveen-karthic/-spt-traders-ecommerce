const Product = require('../models/Product');

exports.getProducts = async (req, res) => {
  try {
    const { inventoryType } = req.query;
    const filter = inventoryType ? { inventoryType } : {};
    const products = await Product.find(filter).populate('itemMasterId');
    res.status(200).json({ products });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.getProductsByCategory = async (req, res) => {
  try {
    const products = await Product.find({ itemMasterId: req.params.categoryId }).populate('itemMasterId');
    res.status(200).json({ products });
  } catch (err) {
    console.error('Error fetching products by category:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Uploaded file:', req.file);
    console.log('Manufacture Date from request:', req.body.manufactureDate);
    console.log('Expiry Date from request:', req.body.expiryDate);

    // Parse price and discount from form data
    const price = parseFloat(req.body.price);
    const discount = parseFloat(req.body.discount) || 0;

    // Prepare product data
    const productData = {
      productName: req.body.productName,
      itemCode: req.body.itemCode,
      price: price,
      discount: discount,
      itemMasterId: req.body.itemMasterId,
      description: req.body.description || '',
    };

    // Add dates if provided
    if (req.body.manufactureDate) {
      productData.manufactureDate = new Date(req.body.manufactureDate);
      console.log('Manufacture Date added:', productData.manufactureDate);
    }
    if (req.body.expiryDate) {
      productData.expiryDate = new Date(req.body.expiryDate);
      console.log('Expiry Date added:', productData.expiryDate);
    }

    console.log('Final product data:', productData);

    // Add image path if file was uploaded
    if (req.file) {
      productData.image = `/uploads/${req.file.filename}`;
    }

    const product = new Product(productData);
    await product.save();

    // Populate the category before returning
    await product.populate('itemMasterId');

    console.log('Product created successfully:', product);
    res.status(201).json({
      message: 'Product created successfully',
      product
    });
  } catch (err) {
    console.error('Error creating product:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const updateData = {
      productName: req.body.productName,
      itemCode: req.body.itemCode,
      price: parseFloat(req.body.price),
      discount: parseFloat(req.body.discount) || 0,
      itemMasterId: req.body.itemMasterId,
      description: req.body.description || '',
    };

    // Add dates if provided
    if (req.body.manufactureDate) {
      updateData.manufactureDate = new Date(req.body.manufactureDate);
    }
    if (req.body.expiryDate) {
      updateData.expiryDate = new Date(req.body.expiryDate);
    }

    // Add image path if new file was uploaded
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('itemMasterId');

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json({
      message: 'Product updated successfully',
      product
    });
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: err.message });
  }
};

// Bulk import products from JSON array
exports.bulkImportProducts = async (req, res) => {
  try {
    const { products } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ error: 'Products array is required' });
    }

    console.log(`Importing ${products.length} products...`);

    const results = {
      success: [],
      failed: [],
      duplicates: []
    };

    for (const productData of products) {
      try {
        // Check if product with same itemCode already exists
        const existing = await Product.findOne({ itemCode: productData.itemCode });

        if (existing) {
          results.duplicates.push({
            itemCode: productData.itemCode,
            productName: productData.productName,
            reason: 'Duplicate itemCode'
          });
          continue;
        }

        // Create new product
        const product = new Product({
          productName: productData.productName,
          itemCode: productData.itemCode,
          price: parseFloat(productData.price) || 0,
          discount: parseFloat(productData.discount) || 0,
          itemMasterId: productData.itemMasterId || null,
          type: productData.type || 'unit',
          description: productData.description || ''
        });

        await product.save();
        results.success.push({
          itemCode: productData.itemCode,
          productName: productData.productName
        });

      } catch (err) {
        results.failed.push({
          itemCode: productData.itemCode,
          productName: productData.productName,
          error: err.message
        });
      }
    }

    console.log('Bulk import completed:', results);

    res.status(200).json({
      message: 'Bulk import completed',
      summary: {
        total: products.length,
        success: results.success.length,
        failed: results.failed.length,
        duplicates: results.duplicates.length
      },
      details: results
    });
  } catch (err) {
    console.error('Error in bulk import:', err);
    res.status(500).json({ error: err.message });
  }
};
