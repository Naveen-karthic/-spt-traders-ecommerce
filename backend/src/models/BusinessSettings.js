const mongoose = require('mongoose');

const businessSettingsSchema = new mongoose.Schema({
  businessName: {
    type: String,
    default: 'SPT TRADERS'
  },
  tagline: {
    type: String,
    default: 'Wholesale & Retail'
  },
  address: {
    type: String,
    default: '123, Main Road, Chennai, Tamil Nadu - 600001'
  },
  phone: {
    type: String,
    default: '+91 98765 43210'
  },
  email: {
    type: String,
    default: 'info@spttraders.com'
  },
  gstin: {
    type: String,
    default: '33ABCDE1234F1Z5'
  },
  logoUrl: {
    type: String,
    default: ''
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// There should only be one document in this collection
businessSettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model('BusinessSettings', businessSettingsSchema);
