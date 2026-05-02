# 🚀 BULK PRODUCT IMPORT - GUIDE

## Fastest Way to Add 2000+ Products!

### 📋 STEP 1: Prepare Your Products JSON

Create a JSON file with your products. Use this format:

```json
[
  {
    "productName": "Product Name",
    "itemCode": "UNIQUE_CODE",
    "price": 100,
    "discount": 0,
    "type": "weight",
    "description": "Optional description"
  }
]
```

### 📝 Field Explanations:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `productName` | string | ✅ Yes | Name of the product |
| `itemCode` | string | ✅ Yes | Unique code (must be unique!) |
| `price` | number | ✅ Yes | Price per unit/kg |
| `discount` | number | No | Discount percentage (default: 0) |
| `type` | string | No | "weight" or "unit" (default: "unit") |
| `description` | string | No | Product description |
| `itemMasterId` | string | No | Category ID (optional) |

### 🎯 Example: Creating Products for Vegetables

**File: `vegetables.json`**
```json
[
  {
    "productName": "Tomato",
    "itemCode": "VEG001",
    "price": 40,
    "discount": 0,
    "type": "weight",
    "description": "Fresh red tomatoes per kg"
  },
  {
    "productName": "Onion",
    "itemCode": "VEG002",
    "price": 30,
    "discount": 0,
    "type": "weight",
    "description": "Fresh onions per kg"
  },
  {
    "productName": "Potato",
    "itemCode": "VEG003",
    "price": 25,
    "discount": 0,
    "type": "weight",
    "description": "Fresh potatoes per kg"
  }
]
```

### 🎯 Example: Creating Unit-Based Products

**File: `packaged-items.json`**
```json
[
  {
    "productName": "Coca Cola 500ml",
    "itemCode": "BEV001",
    "price": 40,
    "discount": 0,
    "type": "unit",
    "description": "500ml bottle"
  },
  {
    "productName": "Bath Soap",
    "itemCode": "HHC001",
    "price": 50,
    "discount": 10,
    "type": "unit",
    "description": "Bath soap bar"
  }
]
```

### ⚡ STEP 2: Run the Import Script

```bash
# Navigate to backend folder
cd "/mnt/d/spt-traders-ecommerce 2/spt-traders-ecommerce/backend"

# Run the import script
node scripts/bulk-import-products.js path/to/your-products.json
```

### 📊 Example Command:

```bash
node scripts/bulk-import-products.js scripts/vegetables.json
```

### 🎉 Output:

```
🔗 Connecting to MongoDB...
✅ Connected to MongoDB
📖 Reading products from vegetables.json...
📦 Found 1500 products to import
✅ Processed 100/1500 products...
✅ Processed 200/1500 products...
...
==================================================
📊 IMPORT SUMMARY
==================================================
Total Products:     1500
✅ Successfully Imported: 1450
⚠️  Duplicates Skipped:  45
❌ Errors:            5
==================================================

✅ Import completed!
```

### 💡 TIPS:

1. **Unique itemCode**: Make sure each product has a unique `itemCode`
2. **Type Selection**: Use "weight" for vegetables (kg), "unit" for packaged items
3. **Validation**: Script automatically checks for duplicates
4. **Error Handling**: Failed imports won't stop the process
5. **Speed**: Can import 2000+ products in under 1 minute!

### 🔧 How to Create Your JSON File:

**Option 1: Manual JSON**
- Create a `.json` file with your data
- Follow the format above

**Option 2: Excel to JSON**
1. Create Excel file with columns: productName, itemCode, price, etc.
2. Use online converter: https://convertio.co/excel-json/
3. Download JSON file

**Option 3: Generate Programmatically**
```javascript
const products = [];
for (let i = 1; i <= 2000; i++) {
  products.push({
    productName: `Product ${i}`,
    itemCode: `PROD${i.toString().padStart(4, '0')}`,
    price: Math.floor(Math.random() * 500) + 10,
    discount: 0,
    type: i % 2 === 0 ? 'weight' : 'unit'
  });
}
console.log(JSON.stringify(products, null, 2));
```

### ✅ CHECKLIST:

- [ ] Create JSON file with products
- [ ] Verify all fields are correct
- [ ] Ensure itemCode values are unique
- [ ] Set correct type ("weight" or "unit")
- [ ] Test with small batch (5-10 products)
- [ ] Run full import
- [ ] Verify products in admin panel

### 🆘 NEED HELP?

Check the example file: `scripts/products-example.json`

Common Errors:
- ❌ "Duplicate itemCode" → Use unique codes
- ❌ "Invalid price" → Ensure price is a number
- ❌ "Missing required field" → Add productName and itemCode

### ⚡ QUICK START:

```bash
# 1. Test with example file (5 products)
node scripts/bulk-import-products.js scripts/products-example.json

# 2. Import your actual products
node scripts/bulk-import-products.js your-products.json

# 3. Check in admin panel
# Go to: http://localhost:5173/admin/products
```

**That's it! You can now import 2000+ products in seconds! 🎉**
