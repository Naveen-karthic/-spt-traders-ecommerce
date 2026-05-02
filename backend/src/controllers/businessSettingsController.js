const BusinessSettings = require('../models/BusinessSettings');

// Get business settings
exports.getBusinessSettings = async (req, res) => {
  try {
    const settings = await BusinessSettings.getSettings();
    res.status(200).json({ settings });
  } catch (err) {
    console.error('Error fetching business settings:', err);
    res.status(500).json({
      error: err.message || 'Failed to fetch business settings'
    });
  }
};

// Update business settings
exports.updateBusinessSettings = async (req, res) => {
  try {
    const settings = await BusinessSettings.getSettings();

    // If logo file is uploaded
    if (req.file) {
      settings.logoUrl = `/uploads/${req.file.filename}`;
    }

    // Update other fields from request body
    const {
      businessName,
      tagline,
      address,
      phone,
      email,
      gstin,
      logoUrl
    } = req.body;

    if (businessName) settings.businessName = businessName;
    if (tagline) settings.tagline = tagline;
    if (address) settings.address = address;
    if (phone) settings.phone = phone;
    if (email) settings.email = email;
    if (gstin) settings.gstin = gstin;
    if (logoUrl) settings.logoUrl = logoUrl;

    settings.updatedBy = req.user?.id;

    await settings.save();

    res.status(200).json({
      message: 'Business settings updated successfully',
      settings
    });
  } catch (err) {
    console.error('Error updating business settings:', err);
    res.status(500).json({
      error: err.message || 'Failed to update business settings'
    });
  }
};
