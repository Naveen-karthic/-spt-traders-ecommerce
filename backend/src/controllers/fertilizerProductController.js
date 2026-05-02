const FertilizerProduct = require('../models/FertilizerProduct');

exports.getFertilizerProducts = async (req, res) => {
  try {
    const products = await FertilizerProduct.find().populate('fertilizerCategoryId');
    res.status(200).json({ products });
  } catch (err) {
    console.error('Error fetching fertilizer products:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.getFertilizerProductsByCategory = async (req, res) => {
  try {
    const products = await FertilizerProduct.find({ fertilizerCategoryId: req.params.categoryId })
      .populate('fertilizerCategoryId');
    res.status(200).json({ products });
  } catch (err) {
    console.error('Error fetching fertilizer products by category:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.createFertilizerProduct = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Uploaded file:', req.file);

    // Parse price and discount from form data
    const price = parseFloat(req.body.price);
    const discount = parseFloat(req.body.discount) || 0;

    // Prepare product data
    const productData = {
      productName: req.body.productName,
      itemCode: req.body.itemCode,
      price: price,
      discount: discount,
      fertilizerCategoryId: req.body.fertilizerCategoryId,
      description: req.body.description || '',
      manufacturer: req.body.manufacturer || '',
      composition: req.body.composition || '',
      weight: req.body.weight || '',
      type: req.body.type || 'unit',
      unit: req.body.unit || 'pcs',
    };

    // Add image path if file was uploaded
    if (req.file) {
      productData.image = `/uploads/${req.file.filename}`;
    }

    const product = new FertilizerProduct(productData);
    await product.save();

    // Populate the category before returning
    await product.populate('fertilizerCategoryId');

    console.log('Fertilizer product created successfully:', product);
    res.status(201).json({
      message: 'Fertilizer product created successfully',
      product
    });
  } catch (err) {
    console.error('Error creating fertilizer product:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateFertilizerProduct = async (req, res) => {
  try {
    const updateData = {
      productName: req.body.productName,
      itemCode: req.body.itemCode,
      price: parseFloat(req.body.price),
      discount: parseFloat(req.body.discount) || 0,
      fertilizerCategoryId: req.body.fertilizerCategoryId,
      description: req.body.description || '',
      manufacturer: req.body.manufacturer || '',
      composition: req.body.composition || '',
      weight: req.body.weight || '',
      type: req.body.type || 'unit',
      unit: req.body.unit || 'pcs',
    };

    // Add image path if new file was uploaded
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const product = await FertilizerProduct.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('fertilizerCategoryId');

    if (!product) {
      return res.status(404).json({ error: 'Fertilizer product not found' });
    }

    res.status(200).json({
      message: 'Fertilizer product updated successfully',
      product
    });
  } catch (err) {
    console.error('Error updating fertilizer product:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteFertilizerProduct = async (req, res) => {
  try {
    const product = await FertilizerProduct.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ error: 'Fertilizer product not found' });
    }

    res.status(200).json({ message: 'Fertilizer product deleted successfully' });
  } catch (err) {
    console.error('Error deleting fertilizer product:', err);
    res.status(500).json({ error: err.message });
  }
};

// Bulk import fertilizer products from JSON array
exports.bulkImportFertilizerProducts = async (req, res) => {
  try {
    const { products } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ error: 'Products array is required' });
    }

    console.log(`Importing ${products.length} fertilizer products...`);

    const results = {
      success: [],
      failed: [],
      duplicates: []
    };

    for (const productData of products) {
      try {
        // Check if product with same itemCode already exists
        const existing = await FertilizerProduct.findOne({ itemCode: productData.itemCode });

        if (existing) {
          results.duplicates.push({
            itemCode: productData.itemCode,
            productName: productData.productName,
            reason: 'Duplicate itemCode'
          });
          continue;
        }

        // Create new product
        const product = new FertilizerProduct({
          productName: productData.productName,
          itemCode: productData.itemCode,
          price: parseFloat(productData.price) || 0,
          discount: parseFloat(productData.discount) || 0,
          fertilizerCategoryId: productData.fertilizerCategoryId || null,
          type: productData.type || 'unit',
          unit: productData.unit || 'pcs',
          description: productData.description || '',
          manufacturer: productData.manufacturer || '',
          composition: productData.composition || '',
          weight: productData.weight || ''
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
