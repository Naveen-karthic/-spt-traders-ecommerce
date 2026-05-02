const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  itemMasterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  itemCode: { type: String, required: true, unique: true },
  price: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  type: { type: String, enum: ['unit', 'weight'], default: 'unit' },
  inventoryType: { type: String, enum: ['grocery', 'fertilizer'], default: 'grocery' },
  unit: { type: String, default: 'pcs' },
  image: { type: String },
  description: { type: String },
  manufactureDate: { type: Date },
  expiryDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
