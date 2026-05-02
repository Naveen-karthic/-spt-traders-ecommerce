import React, { useState, useEffect } from 'react';
import { ShoppingBag, Clock, CheckCircle2, AlertCircle, Eye, Trash2, RefreshCw, Package, Check } from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

interface BillItem {
  product: {
    _id: string;
    productName: string;
    itemCode?: string;
  };
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface Bill {
  _id: string;
  billNumber: string;
  customerName: string;
  phoneNumber: string;
  customerAddress: string;
  items: BillItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  totalAmount: number;
  billType: string;
  status: string;
  createdAt: string;
}

const OrdersManagement: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const token = localStorage.getItem('token');

      const response = await axios.get(`${API_URL}/bills`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('Fetched orders:', response.data);
      setOrders(response.data.bills || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load orders',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOrder = async (orderId: string, billNumber: string) => {
    const result = await Swal.fire({
      title: 'Delete Order?',
      text: `Are you sure you want to delete order ${billNumber}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
    });

    if (result.isConfirmed) {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        const token = localStorage.getItem('token');

        await axios.delete(`${API_URL}/bills/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'Order has been deleted.',
          timer: 2000,
          showConfirmButton: false,
        });

        fetchOrders();
      } catch (error: any) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.error || 'Failed to delete order',
        });
      }
    }
  };

  const handleUpdateStatus = async (orderId: string, billNumber: string, currentStatus: string) => {
    const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
    const statusText = newStatus === 'completed' ? 'Done' : 'Pending';
    const statusColor = newStatus === 'completed' ? 'success' : 'warning';
    const statusIcon = newStatus === 'completed' ? '✓' : '⏰';

    const result = await Swal.fire({
      title: `${statusIcon} Mark as ${statusText}?`,
      text: `Do you want to mark order ${billNumber} as ${statusText}?`,
      icon: statusColor,
      showCancelButton: true,
      confirmButtonColor: newStatus === 'completed' ? '#10b981' : '#f59e0b',
      cancelButtonColor: '#6b7280',
      confirmButtonText: `Yes, mark as ${statusText}`,
    });

    if (result.isConfirmed) {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        const token = localStorage.getItem('token');

        await axios.patch(
          `${API_URL}/bills/${orderId}/status`,
          { status: newStatus },
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        Swal.fire({
          icon: 'success',
          title: 'Status Updated!',
          text: `Order ${billNumber} marked as ${statusText}`,
          timer: 2000,
          showConfirmButton: false,
        });

        fetchOrders();
      } catch (error: any) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.error || 'Failed to update order status',
        });
      }
    }
  };

  const handleViewOrder = (orderId: string) => {
    navigate(`/admin/billing/${orderId}`);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return `₹${price.toFixed(2)}`;
  };

  const filteredOrders = orders.filter(order => {
    if (filterStatus === 'all') return true;
    return order.status === filterStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'done':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
      case 'done':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
      case 'done':
        return 'Done';
      case 'pending':
        return 'Pending';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold text-primary">Orders Management</h2>
          <p className="text-sm text-text-muted mt-1">
            Manage and track all customer orders
          </p>
        </div>
        <button
          onClick={fetchOrders}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-blue-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{orders.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <ShoppingBag className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-yellow-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Pending</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {orders.filter(o => o.status === 'pending').length}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-green-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Completed</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {orders.filter(o => o.status === 'completed').length}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-indigo-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Revenue</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatPrice(orders.reduce((sum, o) => sum + o.totalAmount, 0))}
              </p>
            </div>
            <div className="bg-indigo-100 p-3 rounded-lg">
              <span className="text-2xl font-bold text-indigo-600">₹</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-lg shadow-sm p-2 inline-flex space-x-2">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filterStatus === 'all'
              ? 'bg-blue-600 text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          All Orders ({orders.length})
        </button>
        <button
          onClick={() => setFilterStatus('pending')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filterStatus === 'pending'
              ? 'bg-blue-600 text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Pending ({orders.filter(o => o.status === 'pending').length})
        </button>
        <button
          onClick={() => setFilterStatus('completed')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filterStatus === 'completed'
              ? 'bg-blue-600 text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Completed ({orders.filter(o => o.status === 'completed').length})
        </button>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Orders Found</h3>
            <p className="text-gray-500">
              {filterStatus === 'all'
                ? 'No orders yet. Orders will appear here once customers start purchasing.'
                : `No ${filterStatus} orders found.`}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Order Details
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Customer
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Items
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Amount
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Status
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Date
                  </th>
                  <th className="px-3 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 whitespace-nowrap">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-gray-900 text-sm">{order.billNumber}</div>
                        <div className="text-xs text-gray-500">{order._id}</div>
                        <div className="text-xs text-blue-600 font-medium">{order.billType}</div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="space-y-0.5">
                        <div className="font-medium text-gray-900 text-sm">{order.customerName}</div>
                        <div className="text-xs text-gray-600">{order.phoneNumber}</div>
                        <div className="text-xs text-gray-500 max-w-[150px] truncate">{order.customerAddress}</div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="space-y-0.5">
                        <div className="text-xs font-medium text-gray-900">{order.items.length} items</div>
                        {order.items.slice(0, 2).map((item, idx) => (
                          <div key={idx} className="text-xs text-gray-600">
                            {item.productName} × {item.quantity}
                          </div>
                        ))}
                        {order.items.length > 2 && (
                          <div className="text-xs text-blue-600">+{order.items.length - 2} more</div>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <div className="space-y-0.5">
                        <div className="font-bold text-gray-900 text-sm">{formatPrice(order.totalAmount)}</div>
                        {order.cgst > 0 && (
                          <div className="text-xs text-gray-500">incl. GST</div>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        <span>{getStatusText(order.status)}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <div className="text-xs text-gray-600">{formatDate(order.createdAt)}</div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        {/* Status Toggle Button */}
                        <button
                          onClick={() => handleUpdateStatus(order._id, order.billNumber, order.status)}
                          className={`inline-flex items-center justify-center px-2 py-1 rounded-md font-medium text-xs transition-colors ${
                            order.status === 'pending'
                              ? 'bg-green-600 text-white hover:bg-green-700'
                              : 'bg-yellow-500 text-white hover:bg-yellow-600'
                          }`}
                          title={order.status === 'pending' ? 'Mark as Done' : 'Mark as Pending'}
                        >
                          {order.status === 'pending' ? (
                            <>
                              <Check className="w-3 h-3 mr-1" />
                              <span>Done</span>
                            </>
                          ) : (
                            <>
                              <Package className="w-3 h-3 mr-1" />
                              <span>Pending</span>
                            </>
                          )}
                        </button>

                        {/* View Button */}
                        <button
                          onClick={() => handleViewOrder(order._id)}
                          className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                          title="View order"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDeleteOrder(order._id, order.billNumber)}
                          className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete order"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersManagement;
