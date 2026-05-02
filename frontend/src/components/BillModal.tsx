import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Loader2,
  Package,
  IndianRupee,
  Search,
  Trash2,
  FileText,
} from 'lucide-react';
import Swal from 'sweetalert2';
import axios from 'axios';

interface Product {
  _id: string;
  productName: string;
  itemCode: string;
  price: number;
  type?: 'unit' | 'weight';
}

interface BillItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
  type?: 'unit' | 'weight';
}

interface Customer {
  _id: string;
  name: string;
  phoneNumber: string;
  address?: string;
  gstin?: string;
}

interface BillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  products: Product[];
}

type BillType = 'tax';

const BillModal: React.FC<BillModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  products,
}) => {
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage] = useState(20);

  // Form state
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerGSTIN, setCustomerGSTIN] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<BillItem[]>([]);
  const [billType] = useState<BillType>('tax');
  const [gstRate, setGstRate] = useState(18);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setCustomerName('');
      setPhoneNumber('');
      setCustomerAddress('');
      setCustomerGSTIN('');
      setSelectedProducts([]);
      setGstRate(18);
      setSearchTerm('');
      setCurrentPage(1);
      setCustomers([]);
      setShowSuggestions(false);
    }
  }, [isOpen]);

  const fetchCustomers = async (search: string) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const res = await fetch(`${API_URL}/customers?search=${search}`);
      const data = await res.json();
      setCustomers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const addProductToBill = (product: Product) => {
    const existingItem = selectedProducts.find(
      (item) => item.productId === product._id
    );

    if (existingItem) {
      setSelectedProducts(
        selectedProducts.map((item) =>
          item.productId === product._id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.price,
              }
            : item
        )
      );
    } else {
      setSelectedProducts([
        ...selectedProducts,
        {
          productId: product._id,
          productName: product.productName,
          quantity: 1,
          price: product.price,
          subtotal: product.price,
          type: product.type || 'unit',
        },
      ]);
    }
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity < 0) return;

    setSelectedProducts(
      selectedProducts.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity,
              subtotal: quantity * item.price,
            }
          : item
      )
    );
  };

  const removeProduct = (productId: string) => {
    setSelectedProducts(
      selectedProducts.filter((item) => item.productId !== productId)
    );
  };

  // Filter products based on search term
  const filteredProducts = products.filter((product) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      product.productName.toLowerCase().includes(searchLower) ||
      product.itemCode.toLowerCase().includes(searchLower)
    );
  });

  // Pagination logic
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  // Reset to page 1 when searching
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const getSubtotal = () => {
    return selectedProducts.reduce((total, item) => total + item.subtotal, 0);
  };

  const getGST = () => {
    if (billType !== 'tax') return { cgst: 0, sgst: 0, totalGST: 0 };
    const subtotal = getSubtotal();
    const totalGST = (subtotal * gstRate) / 100;
    return {
      cgst: totalGST / 2,
      sgst: totalGST / 2,
      totalGST,
    };
  };

  const getTotalAmount = () => {
    const subtotal = getSubtotal();
    const { totalGST } = getGST();
    return subtotal + totalGST;
  };

  const validatePhoneNumber = (phone: string): boolean => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  const validateGSTIN = (gstin: string): boolean => {
    const gstinRegex =
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return !gstin || gstinRegex.test(gstin);
  };

  const numberToWords = (num: number): string => {
    const ones = [
      '',
      'One',
      'Two',
      'Three',
      'Four',
      'Five',
      'Six',
      'Seven',
      'Eight',
      'Nine',
      'Ten',
      'Eleven',
      'Twelve',
      'Thirteen',
      'Fourteen',
      'Fifteen',
      'Sixteen',
      'Seventeen',
      'Eighteen',
      'Nineteen',
    ];
    const tens = [
      '',
      '',
      'Twenty',
      'Thirty',
      'Forty',
      'Fifty',
      'Sixty',
      'Seventy',
      'Eighty',
      'Ninety',
    ];

    if (num === 0) return 'Zero';

    const convertLessThanThousand = (n: number): string => {
      if (n === 0) return '';
      if (n < 20) return ones[n];
      if (n < 100)
        return (
          tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '')
        );
      return (
        ones[Math.floor(n / 100)] +
        ' Hundred' +
        (n % 100 !== 0 ? ' ' + convertLessThanThousand(n % 100) : '')
      );
    };

    const convert = (n: number): string => {
      if (n === 0) return '';
      if (n < 1000) return convertLessThanThousand(n);
      if (n < 100000)
        return (
          convertLessThanThousand(Math.floor(n / 1000)) +
          ' Thousand' +
          (n % 1000 !== 0 ? ' ' + convertLessThanThousand(n % 1000) : '')
        );
      if (n < 10000000)
        return (
          convertLessThanThousand(Math.floor(n / 100000)) +
          ' Lakh' +
          (n % 100000 !== 0 ? ' ' + convert(n % 100000) : '')
        );
      return (
        convertLessThanThousand(Math.floor(n / 10000000)) +
        ' Crore' +
        (n % 10000000 !== 0 ? ' ' + convert(n % 10000000) : '')
      );
    };

    const rounded = Math.round(num);
    const amount = convert(rounded);
    return amount + ' Rupees Only';
  };

  const handleSubmit = async () => {
    if (!customerName || !phoneNumber || selectedProducts.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Fields',
        text: 'Please fill in customer name, phone number, and add at least one product',
      });
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Phone Number',
        text: 'Please enter a valid 10-digit Indian mobile number (starting with 6-9)',
      });
      return;
    }

    if (billType === 'tax' && customerGSTIN && !validateGSTIN(customerGSTIN)) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid GSTIN',
        text: 'Please enter a valid GSTIN number',
      });
      return;
    }

    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const token = localStorage.getItem('token');

      const billData = {
        customerName,
        phoneNumber,
        customerAddress,
        customerGSTIN,
        items: selectedProducts.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        billType,
        gstRate,
      };

      const response = await axios.post(`${API_URL}/bills`, billData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const createdBill = response.data.bill;

      await Swal.fire({
        icon: 'success',
        title: 'Bill Created!',
        text: `Tax Invoice ${createdBill.billNumber} created successfully`,
        timer: 2000,
        showConfirmButton: false,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text:
          err.response?.data?.error || err.message || 'Failed to create bill',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Create New Bill</h2>
            <p className="text-sm text-gray-500 mt-1">
              Fill in the details to create a new bill
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Customer Details */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Customer Details
              </h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    const value = e.target.value;
                    setCustomerName(value);

                    if (value.length > 0) {
                      fetchCustomers(value);
                      setShowSuggestions(true);
                    } else {
                      setShowSuggestions(false);
                    }
                  }}
                  placeholder="Enter customer name"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  required
                />
                {/* Suggestions Dropdown */}
                {showSuggestions && customers.length > 0 && (
                  <ul className="relative w-full bg-white border rounded-lg mt-1 shadow-lg z-10 max-h-40 overflow-y-auto">
                    {customers.map((user) => (
                      <li
                        key={user._id}
                        onClick={() => {
                          setCustomerName(user.name);
                          setPhoneNumber(user.phoneNumber);
                          setShowSuggestions(false);
                        }}
                        className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                      >
                        {user.name} ({user.phoneNumber})
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. 9876543210"
                  maxLength={10}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  10-digit mobile number (starting with 6-9)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <textarea
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Customer address"
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                />
              </div>

              {billType === 'tax' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    GSTIN (Optional)
                  </label>
                  <input
                    type="text"
                    value={customerGSTIN}
                    onChange={(e) =>
                      setCustomerGSTIN(e.target.value.toUpperCase())
                    }
                    placeholder="e.g. 33ABCDE1234F1Z5"
                    maxLength={15}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none uppercase"
                  />
                </div>
              )}
            </div>

            {/* GST Settings */}
            {billType === 'tax' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  GST Settings
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    GST Rate
                  </label>
                  <select
                    value={gstRate}
                    onChange={(e) => setGstRate(Number(e.target.value))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                  >
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                    <option value={28}>28%</option>
                  </select>
                </div>

                <div className="p-4 bg-indigo-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-900 mb-2">
                    GST Summary
                  </p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">CGST:</span>
                      <span className="font-medium">{gstRate / 2}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">SGST:</span>
                      <span className="font-medium">{gstRate / 2}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total GST:</span>
                      <span className="font-semibold text-indigo-600">
                        {gstRate}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Add Products */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Add Products</h3>

              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products by name or code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>

              {/* Products Count */}
              <p className="text-sm text-gray-600">
                Showing {currentProducts.length} of {filteredProducts.length}{' '}
                products
                {searchTerm &&
                  ` (filtered from ${products.length} total)`}
              </p>

              {/* Product List */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {currentProducts.map((product) => (
                  <button
                    key={product._id}
                    type="button"
                    onClick={() => addProductToBill(product)}
                    className="w-full flex items-center justify-between p-3 border border-gray-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-all"
                  >
                    <div className="flex items-center space-x-3">
                      <Package className="w-5 h-5 text-indigo-600" />
                      <div className="text-left">
                        <p className="font-medium text-sm text-gray-900">
                          {product.productName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {product.itemCode}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded ${
                          product.type === 'weight'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {product.type === 'weight' ? 'KG' : 'PCS'}
                      </span>
                      <div className="flex items-center space-x-1">
                        <IndianRupee className="w-4 h-4 text-gray-500" />
                        <span className="font-semibold text-gray-900">
                          {product.price}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
                {filteredProducts.length === 0 && (
                  <p className="text-center text-gray-500 py-8">
                    No products found
                  </p>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-300">
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={currentPage === 1}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
                    >
                      Previous
                    </button>

                    <div className="flex items-center space-x-2">
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter((page) => {
                          return (
                            page <= 2 ||
                            page > totalPages - 2 ||
                            Math.abs(page - currentPage) <= 1
                          );
                        })
                        .map((page, idx, arr) => {
                          if (idx > 0 && arr[idx - 1] !== page - 1) {
                            return (
                              <span
                                key={`ellipsis-${page}`}
                                className="px-2 text-gray-400"
                              >
                                ...
                              </span>
                            );
                          }
                          return (
                            <button
                              key={page}
                              type="button"
                              onClick={() => setCurrentPage(page)}
                              className={`px-3 py-2 rounded-lg transition-colors ${
                                currentPage === page
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              }`}
                            >
                              {page}
                            </button>
                          );
                        })}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage((prev) =>
                          Math.min(totalPages, prev + 1)
                        )
                      }
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Selected Products */}
          {selectedProducts.length > 0 && (
            <div className="mt-8 border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Selected Items
              </h3>
              <div className="space-y-3">
                {selectedProducts.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-grow">
                      <p className="font-medium text-gray-900">
                        {item.productName}
                      </p>
                      <p className="text-sm text-gray-600">
                        ₹{item.price} × {item.quantity} = ₹{item.subtotal}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        type="button"
                        onClick={() => {
                          const step = item.type === 'weight' ? 0.25 : 1;
                          updateQuantity(
                            item.productId,
                            Math.max(0, item.quantity - step)
                          );
                        }}
                        className="w-8 h-8 bg-white border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-100"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        step={item.type === 'weight' ? '0.01' : '1'}
                        min="0"
                        value={item.quantity}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value);
                          updateQuantity(
                            item.productId,
                            isNaN(value) ? 0 : value
                          );
                        }}
                        className="w-16 h-8 border border-gray-300 rounded-lg text-center font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const step = item.type === 'weight' ? 0.25 : 1;
                          updateQuantity(item.productId, item.quantity + step);
                        }}
                        className="w-8 h-8 bg-white border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-100"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeProduct(item.productId)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Summary */}
              <div className="mt-6 space-y-3 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">
                    Subtotal
                  </span>
                  <span className="text-xl font-bold">
                    ₹{getSubtotal().toFixed(2)}
                  </span>
                </div>

                {billType === 'tax' && (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">
                        CGST ({gstRate / 2}%)
                      </span>
                      <span className="text-lg font-medium">
                        ₹{getGST().cgst.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">
                        SGST ({gstRate / 2}%)
                      </span>
                      <span className="text-lg font-medium">
                        ₹{getGST().sgst.toFixed(2)}
                      </span>
                    </div>
                  </>
                )}

                <div className="flex justify-between items-center pt-3 border-t border-gray-300">
                  <span className="text-2xl font-semibold text-gray-900">
                    Total Amount
                  </span>
                  <span className="text-3xl font-bold text-indigo-600">
                    ₹{getTotalAmount().toFixed(2)}
                  </span>
                </div>

                <p className="text-xs text-gray-600 italic pt-2">
                  {numberToWords(getTotalAmount())}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 px-6 py-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || selectedProducts.length === 0}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 font-semibold flex items-center space-x-2 shadow-lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Creating...</span>
              </>
            ) : (
              <>
                <FileText className="w-5 h-5" />
                <span>Create Bill</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BillModal;
