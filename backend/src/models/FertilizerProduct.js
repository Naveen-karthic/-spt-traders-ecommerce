const mongoose = require('mongoose');

const fertilizerProductSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  fertilizerCategoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'FertilizerCategory', required: true },
  itemCode: { type: String, required: true, unique: true },
  price: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  type: { type: String, enum: ['unit', 'weight'], default: 'unit' },
  unit: { type: String, default: 'pcs' },
  image: { type: String },
  description: { type: String },
  manufacturer: { type: String },
  composition: { type: String },
  weight: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('FertilizerProduct', fertilizerProductSchema);
