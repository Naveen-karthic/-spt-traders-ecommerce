import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, DollarSign, Package, ShoppingCart, Clock, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

interface Stats {
  totalUsers: number;
  totalAdmins: number;
  regularUsers: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  avgOrderValue: number;
  todayOrders: number;
  todayRevenue: number;
}

const AnalyticsPage: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const token = localStorage.getItem('token');

      const response = await axios.get(`${API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-extrabold text-primary">Deep Analytics</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="premium-card p-6 space-y-2">
              <div className="animate-pulse bg-gray-200 h-6 w-6 rounded"></div>
              <div className="animate-pulse bg-gray-200 h-4 w-24 rounded"></div>
              <div className="animate-pulse bg-gray-200 h-8 w-20 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-extrabold text-primary">Deep Analytics</h2>
        <button
          onClick={fetchStats}
          className="px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent/90 transition-colors font-bold text-sm"
        >
          Refresh Data
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="premium-card p-6 space-y-2">
          <DollarSign className="w-6 h-6 text-accent" />
          <p className="text-xs font-bold text-text-muted uppercase tracking-widest">Total Revenue</p>
          <h4 className="text-2xl font-black text-primary">{stats ? formatCurrency(stats.totalRevenue) : '₹0'}</h4>
        </div>
        <div className="premium-card p-6 space-y-2">
          <Package className="w-6 h-6 text-accent" />
          <p className="text-xs font-bold text-text-muted uppercase tracking-widest">Total Products</p>
          <h4 className="text-2xl font-black text-primary">{stats?.totalProducts || 0}</h4>
        </div>
        <div className="premium-card p-6 space-y-2">
          <ShoppingCart className="w-6 h-6 text-accent" />
          <p className="text-xs font-bold text-text-muted uppercase tracking-widest">Total Orders</p>
          <h4 className="text-2xl font-black text-primary">{stats?.totalOrders || 0}</h4>
        </div>
        <div className="premium-card p-6 space-y-2">
          <Users className="w-6 h-6 text-accent" />
          <p className="text-xs font-bold text-text-muted uppercase tracking-widest">Total Users</p>
          <h4 className="text-2xl font-black text-primary">{stats?.totalUsers || 0}</h4>
        </div>
      </div>

      {/* Order Status Breakdown */}
      <div className="premium-card p-8">
        <h3 className="text-xl font-black text-primary mb-6">Order Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center space-x-4 p-4 bg-yellow-50 rounded-2xl">
            <div className="bg-yellow-500 p-3 rounded-xl">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900">{stats?.pendingOrders || 0}</p>
              <p className="text-sm font-bold text-gray-600">Pending Orders</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-2xl">
            <div className="bg-green-500 p-3 rounded-xl">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900">{stats?.completedOrders || 0}</p>
              <p className="text-sm font-bold text-gray-600">Completed Orders</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-4 bg-red-50 rounded-2xl">
            <div className="bg-red-500 p-3 rounded-xl">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900">{stats?.cancelledOrders || 0}</p>
              <p className="text-sm font-bold text-gray-600">Cancelled Orders</p>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="premium-card p-6">
          <h3 className="text-lg font-black text-primary mb-4">Average Order Value</h3>
          <div className="flex items-baseline space-x-2">
            <span className="text-4xl font-black text-accent">
              {stats ? formatCurrency(stats.avgOrderValue) : '₹0'}
            </span>
          </div>
          <p className="text-sm text-text-muted mt-2">Per order across all time</p>
        </div>

        <div className="premium-card p-6">
          <h3 className="text-lg font-black text-primary mb-4">Today's Performance</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-text-muted">Today's Orders</span>
              <span className="text-xl font-black text-primary">{stats?.todayOrders || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-text-muted">Today's Revenue</span>
              <span className="text-xl font-black text-accent">
                {stats ? formatCurrency(stats.todayRevenue) : '₹0'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* User Breakdown */}
      <div className="premium-card p-8">
        <h3 className="text-xl font-black text-primary mb-6">User Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl">
            <Users className="w-10 h-10 text-blue-600 mx-auto mb-3" />
            <p className="text-3xl font-black text-gray-900">{stats?.totalUsers || 0}</p>
            <p className="text-sm font-bold text-gray-600">Total Users</p>
          </div>
          <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl">
            <BarChart3 className="w-10 h-10 text-purple-600 mx-auto mb-3" />
            <p className="text-3xl font-black text-gray-900">{stats?.totalAdmins || 0}</p>
            <p className="text-sm font-bold text-gray-600">Admins</p>
          </div>
          <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl">
            <TrendingUp className="w-10 h-10 text-green-600 mx-auto mb-3" />
            <p className="text-3xl font-black text-gray-900">{stats?.regularUsers || 0}</p>
            <p className="text-sm font-bold text-gray-600">Regular Users</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
