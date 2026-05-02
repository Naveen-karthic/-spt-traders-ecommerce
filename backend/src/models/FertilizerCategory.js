const mongoose = require('mongoose');

const fertilizerCategorySchema = new mongoose.Schema({
  categoryName: { type: String, required: true, unique: true },
  description: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('FertilizerCategory', fertilizerCategorySchema);
