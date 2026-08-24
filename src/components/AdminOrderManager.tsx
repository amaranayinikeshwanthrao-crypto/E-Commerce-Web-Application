import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import {
  Search,
  Truck,
  CheckCircle2,
  Clock,
  Ban,
  Eye,
  X,
  Edit3,
  MapPin,
  Package,
  Calendar,
  DollarSign
} from 'lucide-react';

export const AdminOrderManager: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Status update modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>('processing');
  const [trackingNumber, setTrackingNumber] = useState<string>('');
  const [carrier, setCarrier] = useState<string>('FedEx Express Courier');
  const [adminNote, setAdminNote] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const { showToast } = useToast();

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const res = await api.getOrders({
        role: 'admin',
        status: statusFilter,
        search
      });
      setOrders(res.orders || []);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, search]);

  const openStatusModal = (order: Order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setTrackingNumber(order.trackingNumber || `TRK-${order.id.replace('ORD-', '')}`);
    setCarrier(order.carrier || 'FedEx Express Courier');
    setAdminNote(order.adminNotes || '');
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      setIsUpdating(true);
      const res = await api.updateOrderStatus(
        selectedOrder.id,
        newStatus,
        trackingNumber,
        carrier,
        adminNote
      );

      showToast('success', 'Order Updated', res.message);
      setSelectedOrder(null);
      await loadOrders();
    } catch (err: any) {
      showToast('error', 'Update Failed', err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            Delivered
          </span>
        );
      case 'shipped':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40 animate-pulse">
            Shipped / In Transit
          </span>
        );
      case 'processing':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
            Processing
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
            Cancelled
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-700/60 text-zinc-300 border border-zinc-600">
            Pending Payment
          </span>
        );
    }
  };

  return (
    <div id="admin-orders-manager" className="space-y-6 animate-in fade-in text-white">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">Fulfillment & Order Control</h2>
          <p className="text-xs text-zinc-400 mt-0.5">Manage shipments, assign tracking numbers, and update delivery timelines.</p>
        </div>
        <button
          onClick={loadOrders}
          className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-300 self-start sm:self-auto"
        >
          Refresh Orders
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, customer name, email, or tracking..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9.5 pr-4 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        {/* Status filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wide whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-orange-500 text-zinc-950 font-bold'
                  : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-3xl bg-zinc-900/70 border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4 font-bold">Order ID</th>
                <th className="py-3.5 px-4 font-bold">Customer</th>
                <th className="py-3.5 px-4 font-bold">Items & Total</th>
                <th className="py-3.5 px-4 font-bold">Status</th>
                <th className="py-3.5 px-4 font-bold">Tracking ID</th>
                <th className="py-3.5 px-4 font-bold">Placed Date</th>
                <th className="py-3.5 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500">
                    Loading customer orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500">
                    No orders found matching filter.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    id={`admin-order-row-${order.id}`}
                    className="hover:bg-zinc-850/50 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-orange-400">
                      #{order.id}
                    </td>

                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-bold text-zinc-100">{order.userName}</p>
                        <p className="text-[10px] text-zinc-400">{order.userEmail}</p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div>
                        <span className="font-mono font-bold text-white text-xs">
                          ${order.total.toFixed(2)}
                        </span>
                        <p className="text-[10px] text-zinc-500">
                          {order.items.length} item{order.items.length === 1 ? '' : 's'} • {order.paymentMethod.toUpperCase()}
                        </p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {getStatusBadge(order.status)}
                    </td>

                    <td className="py-3.5 px-4">
                      {order.trackingNumber ? (
                        <div className="font-mono text-zinc-300 text-[11px]">
                          {order.trackingNumber}
                          <span className="block text-[9px] text-zinc-500">{order.carrier}</span>
                        </div>
                      ) : (
                        <span className="text-zinc-600 text-[10px] italic">Not Assigned</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-zinc-400 text-[11px]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        id={`update-order-btn-${order.id}`}
                        onClick={() => openStatusModal(order)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition-colors flex items-center gap-1.5 ml-auto border border-zinc-700"
                      >
                        <Edit3 className="w-3 h-3 text-orange-400" />
                        <span>Update Status</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Order Status Modal */}
      {selectedOrder && (
        <div
          id="order-status-modal-overlay"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            id="order-status-modal-container"
            className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-black text-white mb-1">
              Fulfillment Status for #{selectedOrder.id}
            </h3>
            <p className="text-xs text-zinc-400 mb-6">
              Customer: <strong className="text-zinc-200">{selectedOrder.userName}</strong> ({selectedOrder.userEmail})
            </p>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-400 mb-1">Order Status Stage</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white font-bold focus:border-orange-500 focus:outline-none"
                >
                  <option value="pending">Pending (Order Registered)</option>
                  <option value="processing">Processing (Packaging in Warehouse)</option>
                  <option value="shipped">Shipped (In Transit with Carrier)</option>
                  <option value="delivered">Delivered (Completed)</option>
                  <option value="cancelled">Cancelled (Void & Restock)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-zinc-400 mb-1">Carrier Partner</label>
                <input
                  type="text"
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                  placeholder="e.g. FedEx Express, DHL, UPS"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-400 mb-1">Carrier Tracking Number</label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. FDX-993821044"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white font-mono focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-400 mb-1">Internal Note / Tracking Event Message</label>
                <textarea
                  rows={2}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="e.g. Dispatched from Oakland Regional Logistics Center..."
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-extrabold shadow-lg shadow-orange-500/20 disabled:opacity-50"
                >
                  {isUpdating ? 'Updating...' : 'Save & Publish Timeline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
