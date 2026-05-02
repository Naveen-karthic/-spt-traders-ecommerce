const Bill = require('../models/Bill');
const Product = require('../models/Product');

exports.createBill = async (req, res) => {
  try {
    const {
      customerName,
      phoneNumber,
      customerAddress,
      customerGSTIN,
      items,
      billType,
      gstRate
    } = req.body;

    console.log('Creating bill:', { customerName, phoneNumber, billType, items });

    // Validate required fields
    if (!customerName || !phoneNumber || !items || items.length === 0) {
      return res.status(400).json({
        error: 'Customer name, phone number, and at least one item are required'
      });
    }

    // Validate phone number (10 digits for Indian numbers)
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return res.status(400).json({
        error: 'Invalid phone number. Please enter a valid 10-digit Indian mobile number.'
      });
    }

    // Calculate subtotal and prepare bill items
    let subtotal = 0;
    const billItems = [];

    for (const item of items) {
      // Find product to get current price
      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          error: `Product with ID ${item.productId} not found`
        });
      }

      const itemSubtotal = product.price * item.quantity;
      subtotal += itemSubtotal;

      billItems.push({
        product: product._id,
        productName: product.productName,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemSubtotal,
        type: product.type || 'unit'
      });
    }

    // Calculate GST based on bill type
    let cgst = 0;
    let sgst = 0;
    let totalAmount = subtotal;

    if (billType === 'tax') {
      // Apply GST for tax invoices
      const gstPercentage = gstRate || 18; // Default 18% GST
      const totalGST = (subtotal * gstPercentage) / 100;
      cgst = totalGST / 2;
      sgst = totalGST / 2;
      totalAmount = subtotal + totalGST;
    }

    // Generate bill number based on type and current month
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');

    // Count bills from current month and year with same type
    const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

    const count = await Bill.countDocuments({
      billType,
      createdAt: {
        $gte: startOfMonth,
        $lte: endOfMonth
      }
    });

    const typePrefix = {
      'tax': 'INV',
      'simple': 'BILL',
      'purchase': 'PUR',
      'estimate': 'EST'
    }[billType] || 'BILL';

    // Find the next available bill number (with retry logic for duplicates)
    let billNumber;
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const currentCount = await Bill.countDocuments({
        billType,
        createdAt: {
          $gte: startOfMonth,
          $lte: endOfMonth
        }
      });

      billNumber = `${typePrefix}-${year}${month}-${(currentCount + 1 + attempts).toString().padStart(4, '0')}`;

      // Check if this bill number already exists
      const existingBill = await Bill.findOne({ billNumber });

      if (!existingBill) {
        // This bill number is available, break out of loop
        break;
      }

      // Bill number exists, try next number
      attempts++;
      console.log(`Bill number ${billNumber} exists, trying next...`);
    }

    if (attempts >= maxAttempts) {
      return res.status(500).json({
        error: 'Unable to generate unique bill number after multiple attempts'
      });
    }

    // Create bill
    const bill = new Bill({
      customerName,
      phoneNumber,
      customerAddress: customerAddress || '',
      customerGSTIN: customerGSTIN || '',
      items: billItems,
      subtotal,
      cgst,
      sgst,
      totalAmount,
      billNumber,
      billType: billType || 'tax',
      createdBy: req.user?.id
    });

    await bill.save();

    // Populate product details in response
    await bill.populate('items.product');

    console.log('Bill created successfully:', bill);

    res.status(201).json({
      message: 'Bill created successfully',
      bill
    });
  } catch (err) {
    console.error('Error creating bill:', err);
    res.status(500).json({
      error: err.message || 'Failed to create bill'
    });
  }
};

exports.getAllBills = async (req, res) => {
  try {
    const bills = await Bill.find()
      .populate('items.product')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ bills });
  } catch (err) {
    console.error('Error fetching bills:', err);
    res.status(500).json({
      error: err.message || 'Failed to fetch bills'
    });
  }
};

exports.getBillById = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('items.product')
      .populate('createdBy', 'name email');

    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    res.status(200).json({ bill });
  } catch (err) {
    console.error('Error fetching bill:', err);
    res.status(500).json({
      error: err.message || 'Failed to fetch bill'
    });
  }
};

exports.deleteBill = async (req, res) => {
  try {
    const bill = await Bill.findByIdAndDelete(req.params.id);

    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    res.status(200).json({ message: 'Bill deleted successfully' });
  } catch (err) {
    console.error('Error deleting bill:', err);
    res.status(500).json({
      error: err.message || 'Failed to delete bill'
    });
  }
};

exports.updateBillStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'completed', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    // Update status
    bill.status = status;
    await bill.save();

    // Populate product details for response
    await bill.populate('items.product');

    console.log(`Bill ${bill.billNumber} status updated to: ${status}`);

    res.status(200).json({
      message: 'Bill status updated successfully',
      bill
    });
  } catch (err) {
    console.error('Error updating bill status:', err);
    res.status(500).json({
      error: err.message || 'Failed to update bill status'
    });
  }
};
