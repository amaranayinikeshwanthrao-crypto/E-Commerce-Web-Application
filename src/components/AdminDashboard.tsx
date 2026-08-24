import React, { useEffect, useState } from 'react';
import { AdminStats } from '../types';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import {
  DollarSign,
  ShoppingCart,
  Users,
  AlertTriangle,
  TrendingUp,
  Package,
  RotateCcw,
  Layers,
  ArrowUpRight
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigateTab: (tab: 'products' | 'orders') => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateTab }) => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const { showToast } = useToast();

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const res = await api.getAdminStats();
      setStats(res.stats);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleResetData = async () => {
    if (confirm('Reset store database back to initial seeds (products, demo orders, sample reviews)?')) {
      try {
        setIsResetting(true);
        const res = await api.resetDemoData();
        showToast('success', 'Database Reset', res.message);
        await fetchStats();
      } catch (err: any) {
        showToast('error', 'Reset Failed', err.message);
      } finally {
        setIsResetting(false);
      }
    }
  };

  if (isLoading || !stats) {
    return (
      <div className="p-12 text-center text-xs text-zinc-500">
        Loading analytics dashboard...
      </div>
    );
  }

  const maxRevenueDay = Math.max(...stats.salesByDay.map(s => s.revenue), 100);

  return (
    <div id="admin-dashboard-view" className="space-y-8 animate-in fade-in">
      
      {/* Top Banner with Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">Store Analytics & Operational KPIs</h2>
          <p className="text-xs text-zinc-400 mt-0.5">Real-time inventory metrics, order fulfillment, and sales velocity.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="admin-reset-demo-btn"
            onClick={handleResetData}
            disabled={isResetting}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white transition-colors"
            title="Reset store database back to sample defaults"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Revenue */}
        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">Total Gross Sales</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white font-mono">
              ${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-semibold">
              <TrendingUp className="w-3 h-3" /> +18.4% this week
            </p>
          </div>
        </div>

        {/* Total Orders */}
        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">All Time Orders</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white font-mono">{stats.totalOrders}</h3>
            <p className="text-[11px] text-zinc-400 mt-1">
              <strong className="text-amber-400">{stats.pendingOrders}</strong> awaiting fulfillment
            </p>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">Low Stock Warnings</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-amber-400 font-mono">{stats.lowStockCount}</h3>
            <p className="text-[11px] text-zinc-400 mt-1">Products with ≤ 5 units left</p>
          </div>
        </div>

        {/* Active Customers */}
        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">Registered Accounts</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white font-mono">{stats.totalCustomers}</h3>
            <p className="text-[11px] text-zinc-400 mt-1">Verified buyer profiles</p>
          </div>
        </div>

      </div>

      {/* Charts & Breakdown Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sales Trend Chart (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-zinc-900/70 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-orange-400" />
                Revenue & Sales Trajectory (Last 7 Days)
              </h3>
              <p className="text-[11px] text-zinc-400">Daily store transaction volume</p>
            </div>
          </div>

          <div className="h-44 flex items-end justify-between gap-3 pt-6 pb-2">
            {stats.salesByDay.map((day, idx) => {
              const heightPct = Math.max(12, Math.round((day.revenue / maxRevenueDay) * 100));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="text-[10px] font-mono text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    ${day.revenue}
                  </div>
                  <div
                    className="w-full max-w-[36px] bg-gradient-to-t from-orange-600 to-amber-400 rounded-t-lg transition-all group-hover:brightness-125"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[10px] text-zinc-400 font-mono">{day.date}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Inventory Breakdown (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-zinc-900/70 border border-zinc-800 space-y-4">
          <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-orange-400" />
            Inventory Value by Category
          </h3>

          <div className="space-y-3 pt-1">
            {stats.categoryDistribution.map((cat, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300 font-medium">{cat.category}</span>
                  <span className="font-mono text-zinc-400">${cat.value.toLocaleString()} ({cat.count} items)</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-500 rounded-full"
                    style={{ width: `${Math.min(100, (cat.value / (stats.totalRevenue || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Quick Access Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <button
          id="admin-quick-products-btn"
          onClick={() => onNavigateTab('products')}
          className="p-5 rounded-2xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 text-left transition-all group flex items-center justify-between"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 group-hover:scale-105 transition-transform">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-white">Manage Product Catalog</h4>
              <p className="text-xs text-zinc-400">Add new items, modify pricing, upload images & update stock.</p>
            </div>
          </div>
          <ArrowUpRight className="w-5 h-5 text-zinc-500 group-hover:text-white transition-colors" />
        </button>

        <button
          id="admin-quick-orders-btn"
          onClick={() => onNavigateTab('orders')}
          className="p-5 rounded-2xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 text-left transition-all group flex items-center justify-between"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-white">Fulfill & Dispatch Orders</h4>
              <p className="text-xs text-zinc-400">Advance shipping timelines, add tracking codes & manage returns.</p>
            </div>
          </div>
          <ArrowUpRight className="w-5 h-5 text-zinc-500 group-hover:text-white transition-colors" />
        </button>
      </div>

    </div>
  );
};
