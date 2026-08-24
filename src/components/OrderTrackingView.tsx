import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Package,
  Search,
  Truck,
  CheckCircle2,
  Clock,
  AlertCircle,
  MapPin,
  FileText,
  Ban,
  Copy,
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';

interface OrderTrackingViewProps {
  initialOrderId?: string | null;
  onNavigateShop: () => void;
}

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  initialOrderId,
  onNavigateShop
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchInput, setSearchInput] = useState<string>(initialOrderId || '');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [showReceiptModal, setShowReceiptModal] = useState<boolean>(false);

  const loadUserOrders = async () => {
    try {
      setIsLoading(true);
      const res = await api.getOrders({
        userId: user?.id,
        role: user?.role
      });
      setOrders(res.orders || []);

      if (initialOrderId) {
        const match = (res.orders || []).find(o => o.id.toLowerCase() === initialOrderId.toLowerCase());
        if (match) {
          setSelectedOrder(match);
        } else {
          // fetch directly
          try {
            const single = await api.getOrderById(initialOrderId);
            setSelectedOrder(single.order);
          } catch (e) {
            // ignore
          }
        }
      } else if (res.orders && res.orders.length > 0) {
        setSelectedOrder(res.orders[0]);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUserOrders();
  }, [user, initialOrderId]);

  const handleSearchOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;

    try {
      setIsLoading(true);
      const res = await api.getOrderById(searchInput.trim());
      setSelectedOrder(res.order);
      showToast('success', 'Order Located', `Found details for Order #${res.order.id}`);
    } catch (err: any) {
      showToast('error', 'Not Found', `No active order matches "${searchInput}". Please verify the ID.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    if (confirm(`Are you sure you want to cancel Order #${selectedOrder.id}?`)) {
      try {
        setIsCancelling(true);
        const res = await api.cancelOrder(selectedOrder.id, 'Customer cancellation via self-service tracker');
        setSelectedOrder(res.order);
        setOrders(prev => prev.map(o => o.id === res.order.id ? res.order : o));
        showToast('info', 'Order Cancelled', res.message);
      } catch (err: any) {
        showToast('error', 'Cancellation Failed', err.message);
      } finally {
        setIsCancelling(false);
      }
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast('info', 'Copied to Clipboard', `${label}: ${text}`);
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
          </span>
        );
      case 'shipped':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40 flex items-center gap-1.5 animate-pulse">
            <Truck className="w-3.5 h-3.5" /> In Transit
          </span>
        );
      case 'processing':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Processing & Packing
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1.5">
            <Ban className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-zinc-700/60 text-zinc-300 border border-zinc-600 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Order Placed
          </span>
        );
    }
  };

  return (
    <div id="order-tracking-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-orange-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
              <Package className="w-4 h-4" /> Live Tracking Hub
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Package & Shipment Status
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Track your parcel route from warehouse fulfillment to final doorstep delivery.
            </p>
          </div>

          {/* Quick Search Bar */}
          <form onSubmit={handleSearchOrder} className="flex gap-2 max-w-md w-full">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                id="order-search-input"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search Order ID (e.g. ORD-849201)"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9.5 pr-3 py-2.5 text-xs text-white placeholder:text-zinc-500 font-mono focus:outline-none focus:border-orange-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs shadow-lg transition-colors shrink-0"
            >
              Track
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Orders History List (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-zinc-200">Recent Orders ({orders.length})</h3>
            <button
              id="refresh-orders-btn"
              onClick={loadUserOrders}
              className="text-xs text-orange-400 hover:underline"
            >
              Refresh
            </button>
          </div>

          {isLoading && orders.length === 0 ? (
            <div className="p-8 bg-zinc-900/40 rounded-2xl border border-zinc-800 text-center text-xs text-zinc-500">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="p-8 bg-zinc-900/40 rounded-2xl border border-zinc-800 text-center text-zinc-400 space-y-3">
              <Package className="w-10 h-10 mx-auto text-zinc-600" />
              <p className="text-xs font-semibold text-zinc-300">No orders placed yet</p>
              <p className="text-[11px] text-zinc-500">
                You haven't placed an order yet in this session. Head to our store to make your first purchase!
              </p>
              <button
                onClick={onNavigateShop}
                className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs transition-colors"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {orders.map((order) => (
                <div
                  key={order.id}
                  id={`order-list-item-${order.id}`}
                  onClick={() => setSelectedOrder(order)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                    selectedOrder?.id === order.id
                      ? 'bg-zinc-900 border-orange-500 shadow-lg shadow-orange-500/5'
                      : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono font-bold text-xs text-orange-400">
                      #{order.id}
                    </span>
                    {getStatusBadge(order.status)}
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    {order.items.slice(0, 3).map((item, idx) => (
                      <img
                        key={idx}
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-10 h-10 rounded-lg object-cover bg-zinc-950 border border-zinc-800"
                      />
                    ))}
                    {order.items.length > 3 && (
                      <span className="text-[10px] font-mono text-zinc-400 bg-zinc-800 px-1.5 py-1 rounded">
                        +{order.items.length - 3}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-2 border-t border-zinc-800/60">
                    <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    <span className="font-mono font-bold text-white">${order.total.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Selected Order Details & Tracking Visualizer (8 cols) */}
        <div className="lg:col-span-8">
          {selectedOrder ? (
            <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-8 shadow-xl text-white">
              
              {/* Order Header Summary */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="font-extrabold text-xl sm:text-2xl text-white font-mono">
                      Order #{selectedOrder.id}
                    </h2>
                    {getStatusBadge(selectedOrder.status)}
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    Placed on {new Date(selectedOrder.createdAt).toLocaleString()} • Recipient: <strong className="text-zinc-200">{selectedOrder.userName}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="order-receipt-btn"
                    onClick={() => setShowReceiptModal(true)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-semibold text-zinc-200 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-orange-400" />
                    Receipt
                  </button>

                  {selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
                    <button
                      id="order-cancel-btn"
                      onClick={handleCancelOrder}
                      disabled={isCancelling}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-300 transition-colors disabled:opacity-40"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      {isCancelling ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                  )}
                </div>
              </div>

              {/* Carrier & Tracking Code Bar */}
              <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800/90 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-zinc-500 text-[11px] block">Carrier Partner</span>
                  <span className="font-bold text-zinc-200 flex items-center gap-1.5 mt-0.5">
                    <Truck className="w-3.5 h-3.5 text-blue-400" />
                    {selectedOrder.carrier || 'Priority Express Dispatch'}
                  </span>
                </div>

                <div>
                  <span className="text-zinc-500 text-[11px] block">Tracking ID</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-mono font-bold text-orange-400">
                      {selectedOrder.trackingNumber || `TRK-${selectedOrder.id.replace('ORD-', '')}`}
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          selectedOrder.trackingNumber || `TRK-${selectedOrder.id.replace('ORD-', '')}`,
                          'Tracking ID'
                        )
                      }
                      className="text-zinc-400 hover:text-white"
                      title="Copy tracking number"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div>
                  <span className="text-zinc-500 text-[11px] block">Estimated Delivery</span>
                  <span className="font-bold text-emerald-400 mt-0.5 block">
                    {selectedOrder.estimatedDelivery || 'In 2-3 Business Days'}
                  </span>
                </div>
              </div>

              {/* Real-time Visual Tracking Journey Timeline */}
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-zinc-200 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-orange-400" />
                  Live Order Journey Progress
                </h3>

                <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-zinc-800">
                  {selectedOrder.timeline.map((step, idx) => (
                    <div key={idx} className="relative flex items-start gap-4">
                      {/* Step Indicator Dot */}
                      <div
                        className={`absolute -left-6 sm:-left-8 w-6 sm:w-8 h-6 sm:h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                          step.completed
                            ? 'bg-emerald-500 border-emerald-400 text-zinc-950 font-bold shadow-md shadow-emerald-500/20'
                            : step.current
                            ? 'bg-orange-500 border-orange-400 text-zinc-950 font-bold animate-pulse shadow-md shadow-orange-500/30'
                            : 'bg-zinc-900 border-zinc-700 text-zinc-500'
                        }`}
                      >
                        {step.completed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                        ) : (
                          <span className="text-[11px] font-bold">{idx + 1}</span>
                        )}
                      </div>

                      {/* Step Card Content */}
                      <div
                        className={`flex-1 p-4 rounded-2xl border transition-colors ${
                          step.current
                            ? 'bg-orange-500/10 border-orange-500/40 text-white'
                            : step.completed
                            ? 'bg-zinc-900/90 border-zinc-800 text-zinc-200'
                            : 'bg-zinc-950/40 border-zinc-800/40 text-zinc-500'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                          <h4 className="font-bold text-xs sm:text-sm text-zinc-100 flex items-center gap-2">
                            {step.title}
                            {step.current && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-orange-500 text-zinc-950 animate-pulse">
                                CURRENT STATUS
                              </span>
                            )}
                          </h4>
                          <span className="text-[11px] font-mono text-zinc-400">{step.timestamp}</span>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Package Content & Shipping Address */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-zinc-800">
                {/* Items in Package */}
                <div>
                  <h4 className="font-bold text-xs text-zinc-300 mb-3">Items in this Package</h4>
                  <div className="space-y-2.5">
                    {selectedOrder.items.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-10 h-10 rounded-lg object-cover bg-zinc-900"
                          />
                          <div>
                            <p className="text-xs font-semibold text-zinc-100 line-clamp-1">{item.title}</p>
                            <p className="text-[10px] text-zinc-400">Qty: {item.quantity} • {item.category}</p>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-zinc-200">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Destination & Payment Info */}
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-xs text-zinc-300 mb-2 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-400" />
                      Delivery Destination
                    </h4>
                    <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-400 space-y-1">
                      <p className="font-bold text-zinc-200">{selectedOrder.shippingAddress.fullName}</p>
                      <p>{selectedOrder.shippingAddress.street}</p>
                      <p>
                        {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}
                      </p>
                      <p>{selectedOrder.shippingAddress.country}</p>
                      {selectedOrder.shippingAddress.phone && (
                        <p className="text-zinc-500 font-mono text-[11px]">{selectedOrder.shippingAddress.phone}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-xs text-zinc-300 mb-1">Financial Summary</h4>
                    <div className="flex justify-between text-xs text-zinc-400 py-1">
                      <span>Total Paid ({selectedOrder.paymentMethod.toUpperCase()})</span>
                      <span className="font-mono font-bold text-orange-400 text-sm">
                        ${selectedOrder.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center p-8 bg-zinc-900/40 rounded-3xl border border-zinc-800 text-center text-zinc-400">
              <Package className="w-12 h-12 text-zinc-600 mb-3" />
              <h3 className="font-bold text-base text-zinc-200">Select an Order to Track</h3>
              <p className="text-xs text-zinc-500 max-w-sm mt-1">
                Choose an order from the list on the left or enter any Order ID in the top search bar.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Printable Receipt Modal */}
      {showReceiptModal && selectedOrder && (
        <div
          id="receipt-modal-overlay"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowReceiptModal(false)}
        >
          <div
            id="receipt-container"
            className="bg-white text-zinc-950 rounded-3xl max-w-lg w-full p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowReceiptModal(false)}
              className="absolute top-4 right-4 p-2 text-zinc-500 hover:text-zinc-950 font-bold"
            >
              ✕
            </button>

            <div className="text-center pb-6 border-b border-zinc-200">
              <h3 className="text-xl font-black tracking-tight">AURORA STORE</h3>
              <p className="text-xs text-zinc-500">Official Order Invoice & Receipt</p>
              <div className="mt-3 inline-block font-mono text-xs px-3 py-1 bg-zinc-100 rounded-lg font-bold">
                Order #{selectedOrder.id}
              </div>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Date:</span>
                <span className="font-mono">{new Date(selectedOrder.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Billed To:</span>
                <span className="font-semibold text-zinc-900">{selectedOrder.userName}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Payment:</span>
                <span className="font-mono uppercase">{selectedOrder.paymentMethod}</span>
              </div>

              <div className="pt-3 border-t border-zinc-200 space-y-2">
                {selectedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span className="text-zinc-700">{it.quantity}x {it.title}</span>
                    <span className="font-mono font-bold">${(it.price * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-zinc-200 space-y-1 font-mono">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span>${selectedOrder.subtotal.toFixed(2)}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount ({selectedOrder.couponCode})</span>
                    <span>-${selectedOrder.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span>Shipping</span>
                  <span>${selectedOrder.shippingCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Tax</span>
                  <span>${selectedOrder.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-zinc-950 pt-2 border-t border-zinc-300">
                  <span>Total Paid</span>
                  <span>${selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-200 text-center">
              <button
                onClick={() => window.print()}
                className="w-full py-2.5 rounded-xl bg-zinc-950 text-white font-bold text-xs hover:bg-zinc-800 transition-colors"
              >
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
