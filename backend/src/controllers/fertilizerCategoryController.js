const FertilizerCategory = require('../models/FertilizerCategory');

exports.getFertilizerCategories = async (req, res) => {
  try {
    const categories = await FertilizerCategory.find();
    res.status(200).json({ categories });
  } catch (err) {
    console.error('Error fetching fertilizer categories:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.createFertilizerCategory = async (req, res) => {
  try {
    const { categoryName, description } = req.body;

    if (!categoryName) {
      return res.status(400).json({ error: 'Category name is required' });
    }

    // Check if category already exists
    const existingCategory = await FertilizerCategory.findOne({ categoryName });

    if (existingCategory) {
      return res.status(400).json({ error: 'Fertilizer category already exists' });
    }

    const category = new FertilizerCategory({
      categoryName,
      description
    });

    await category.save();
    res.status(201).json({ category, message: 'Fertilizer category created successfully' });
  } catch (err) {
    console.error('Error creating fertilizer category:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateFertilizerCategory = async (req, res) => {
  try {
    const { categoryName, description } = req.body;

    const category = await FertilizerCategory.findByIdAndUpdate(
      req.params.id,
      { categoryName, description },
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ error: 'Fertilizer category not found' });
    }

    res.status(200).json({ category, message: 'Fertilizer category updated successfully' });
  } catch (err) {
    console.error('Error updating fertilizer category:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteFertilizerCategory = async (req, res) => {
  try {
    const category = await FertilizerCategory.findByIdAndDelete(req.params.id);

    if (!category) {
      return res.status(404).json({ error: 'Fertilizer category not found' });
    }

    res.status(200).json({ message: 'Fertilizer category deleted successfully' });
  } catch (err) {
    console.error('Error deleting fertilizer category:', err);
    res.status(500).json({ error: err.message });
  }
};
