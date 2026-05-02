const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  itemName: { type: String, required: true, unique: true },
  description: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);
