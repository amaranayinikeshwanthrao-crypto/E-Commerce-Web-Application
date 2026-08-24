import React, { useState, useEffect } from 'react';
import { Product, Order } from './types';
import { api } from './api/client';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { ToastContainer } from './components/ToastContainer';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTrackingView } from './components/OrderTrackingView';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminProductManager } from './components/AdminProductManager';
import { AdminOrderManager } from './components/AdminOrderManager';
import { AuthModal } from './components/AuthModal';
import {
  SlidersHorizontal,
  ArrowUpDown,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Package,
  Layers,
  ArrowRight,
  TrendingUp,
  Tag,
  RefreshCw,
  ShoppingBag
} from 'lucide-react';

function StoreApp() {
  const { user, isAdmin, quickSwitchAccount } = useAuth();
  const { setIsCartOpen } = useCart();

  // Navigation & Active View state
  const [currentTab, setCurrentTab] = useState<'shop' | 'tracking' | 'admin'>('shop');
  const [adminSubTab, setAdminSubTab] = useState<'overview' | 'products' | 'orders'>('overview');

  // Product Catalog & Filter State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating' | 'newest'>('featured');
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);

  // Modals & Tracking state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<string | null>(null);

  // Load product catalog
  const loadCatalog = async () => {
    try {
      setIsLoadingProducts(true);
      const [prodRes, catRes] = await Promise.all([
        api.getProducts({
          category: selectedCategory,
          search: searchQuery,
          minPrice,
          maxPrice,
          inStockOnly,
          sort: sortOption
        }),
        api.getCategories()
      ]);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      console.error('Failed to load catalog:', err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, [selectedCategory, searchQuery, sortOption, minPrice, maxPrice, inStockOnly]);

  const handleOrderSuccess = (order: Order) => {
    setActiveTrackingOrderId(order.id);
    setCurrentTab('tracking');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-orange-500 selection:text-zinc-950">
      
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        
        {/* ========================================================
            VIEW 1: STOREFRONT & PRODUCT CATALOG
            ======================================================== */}
        {currentTab === 'shop' && (
          <div id="shop-view" className="space-y-8 pb-16">
            
            {/* Store Hero Banner */}
            <section className="relative overflow-hidden bg-gradient-to-b from-zinc-900 via-zinc-900/60 to-zinc-950 border-b border-zinc-800/80 py-12 sm:py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Next-Gen Audio & Workspace Gear</span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                      Engineered for Focus, Crafted for Elegance.
                    </h1>

                    <p className="text-zinc-400 text-sm sm:text-base max-w-xl leading-relaxed">
                      Explore our curated collection of mechanical keyboards, active noise cancelling acoustics, and handcrafted workspace aesthetics.
                    </p>

                    {/* Quick Promo Coupons Banner */}
                    <div className="pt-2 flex flex-wrap items-center gap-2.5 text-xs">
                      <span className="text-zinc-400 font-semibold flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5 text-orange-400" /> Active Promo Codes:
                      </span>
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-zinc-800 text-orange-400 border border-zinc-700">
                        SUMMER20 (20% OFF)
                      </span>
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-zinc-800 text-emerald-400 border border-zinc-700">
                        WELCOME10 ($10 OFF)
                      </span>
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-zinc-800 text-blue-400 border border-zinc-700">
                        FREESHIP (Orders $30+)
                      </span>
                    </div>
                  </div>

                  {/* Hero Featured Badge Card */}
                  <div className="lg:col-span-5 hidden lg:block">
                    <div className="relative rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl p-4.5 group">
                      <img
                        src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
                        alt="Featured headphones"
                        className="w-full h-56 object-cover rounded-2xl group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-orange-400 tracking-wider">
                            Spotlight Product
                          </span>
                          <h4 className="font-bold text-sm text-white">AuraStudio Pro ANC Headphones</h4>
                        </div>
                        <button
                          onClick={() => {
                            const p = products.find(i => i.id === 'prod_01');
                            if (p) setSelectedProduct(p);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs shadow-md transition-colors"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Catalog Filter & Product Grid Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Category Pills Slider */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
                <button
                  id="category-pill-all"
                  onClick={() => setSelectedCategory('All')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    selectedCategory === 'All'
                      ? 'bg-orange-500 text-zinc-950 shadow-lg shadow-orange-500/20 scale-105'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800'
                  }`}
                >
                  All Products
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    id={`category-pill-${cat.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      selectedCategory === cat.name
                        ? 'bg-orange-500 text-zinc-950 shadow-lg shadow-orange-500/20 scale-105'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800'
                    }`}
                  >
                    {cat.name} <span className="opacity-60 text-[10px]">({cat.count})</span>
                  </button>
                ))}
              </div>

              {/* Controls Bar: Sort, Price Filter, Stock toggle */}
              <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800/90 mb-8 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-4 flex-wrap">
                  
                  {/* Sort dropdown */}
                  <div className="flex items-center gap-2">
                    <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
                    <span className="font-semibold text-zinc-400">Sort by:</span>
                    <select
                      id="catalog-sort-select"
                      value={sortOption}
                      onChange={(e) => setSortOption(e.target.value as any)}
                      className="bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-orange-500"
                    >
                      <option value="featured">Featured First</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                      <option value="rating">Highest Rated</option>
                      <option value="newest">Newest Arrivals</option>
                    </select>
                  </div>

                  {/* In Stock toggle */}
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="accent-orange-500 w-4 h-4 rounded"
                    />
                    <span className="text-zinc-300 font-medium">In-Stock Only</span>
                  </label>

                  {/* Max Price Range Filter */}
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400 font-semibold">Max Price:</span>
                    <span className="font-mono text-orange-400 font-bold">${maxPrice}</span>
                    <input
                      type="range"
                      min="50"
                      max="500"
                      step="25"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="accent-orange-500 w-24 sm:w-32 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="text-zinc-400 font-mono">
                  Showing <strong className="text-white">{products.length}</strong> items
                </div>
              </div>

              {/* Product Grid */}
              {isLoadingProducts ? (
                <div className="py-24 text-center text-xs text-zinc-500 flex flex-col items-center gap-3">
                  <RefreshCw className="w-6 h-6 animate-spin text-orange-400" />
                  <span>Loading product catalog...</span>
                </div>
              ) : products.length === 0 ? (
                <div className="py-24 text-center p-8 rounded-3xl bg-zinc-900/40 border border-zinc-800 space-y-3">
                  <ShoppingBag className="w-12 h-12 mx-auto text-zinc-600" />
                  <h3 className="text-base font-bold text-zinc-200">No products found</h3>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                    Try adjusting your search terms, price slider, or selecting "All Products".
                  </p>
                  <button
                    onClick={() => {
                      setSelectedCategory('All');
                      setSearchQuery('');
                      setMaxPrice(500);
                      setInStockOnly(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={(p) => setSelectedProduct(p)}
                    />
                  ))}
                </div>
              )}

            </div>
          </div>
        )}

        {/* ========================================================
            VIEW 2: ORDER TRACKING HUB
            ======================================================== */}
        {currentTab === 'tracking' && (
          <OrderTrackingView
            initialOrderId={activeTrackingOrderId}
            onNavigateShop={() => setCurrentTab('shop')}
          />
        )}

        {/* ========================================================
            VIEW 3: ADMIN MANAGEMENT PORTAL
            ======================================================== */}
        {currentTab === 'admin' && (
          <div id="admin-portal-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            
            {/* Admin Header & Access Control Banner */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-zinc-900 via-zinc-900 to-zinc-950 border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-zinc-950 uppercase tracking-wide">
                    Admin Portal
                  </span>
                  <span className="text-xs text-zinc-400">Authenticated Session: <strong className="text-white">{user?.name}</strong></span>
                </div>
                <h1 className="text-2xl font-black text-white">Store Control Center & Inventory Hub</h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Full CRUD catalog management, real-time order lifecycle fulfillment, and analytics.
                </p>
              </div>

              {/* Subtab navigation */}
              <div className="flex items-center gap-1.5 bg-zinc-950/80 p-1.5 rounded-2xl border border-zinc-800 self-start md:self-auto">
                <button
                  id="admin-subtab-overview"
                  onClick={() => setAdminSubTab('overview')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    adminSubTab === 'overview'
                      ? 'bg-amber-400 text-zinc-950 shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Dashboard KPIs
                </button>
                <button
                  id="admin-subtab-products"
                  onClick={() => setAdminSubTab('products')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    adminSubTab === 'products'
                      ? 'bg-amber-400 text-zinc-950 shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Manage Products
                </button>
                <button
                  id="admin-subtab-orders"
                  onClick={() => setAdminSubTab('orders')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    adminSubTab === 'orders'
                      ? 'bg-amber-400 text-zinc-950 shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Fulfill Orders
                </button>
              </div>
            </div>

            {/* Subtab Contents */}
            {adminSubTab === 'overview' && (
              <AdminDashboard onNavigateTab={(tab) => setAdminSubTab(tab)} />
            )}

            {adminSubTab === 'products' && (
              <AdminProductManager />
            )}

            {adminSubTab === 'orders' && (
              <AdminOrderManager />
            )}

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-800/80 bg-zinc-950 text-xs text-zinc-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-white tracking-tight">AURORA STORE</span>
            <span>• Full-Stack E-Commerce Web Application</span>
          </div>
          <div className="flex items-center gap-4 text-zinc-500">
            <span>REST API Backend</span>
            <span>•</span>
            <span>Role-Based Access (Admin/User)</span>
            <span>•</span>
            <span>Live Order Tracking</span>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onRefreshProduct={(updated) => {
          setSelectedProduct(updated);
          setProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
        }}
        onDirectCheckout={() => {
          setSelectedProduct(null);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Slide-Over Cart Drawer */}
      <CartDrawer onOpenCheckout={() => setIsCheckoutOpen(true)} />

      {/* Multi-Step Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* User Login & Register Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Toast Notification Stream */}
      <ToastContainer />

    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <StoreApp />
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
