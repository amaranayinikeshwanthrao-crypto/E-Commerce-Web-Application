import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  ShoppingBag,
  Search,
  Package,
  ShieldCheck,
  User as UserIcon,
  Store,
  ArrowRightLeft,
  LogOut,
  ChevronDown
} from 'lucide-react';

interface NavbarProps {
  currentTab: 'shop' | 'tracking' | 'admin';
  setCurrentTab: (tab: 'shop' | 'tracking' | 'admin') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenAuthModal: () => void;
  onOpenCheckout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  searchQuery,
  setSearchQuery,
  onOpenAuthModal
}) => {
  const { user, isAdmin, logout, quickSwitchAccount } = useAuth();
  const { itemCount, subtotal, setIsCartOpen } = useCart();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <button
              id="brand-logo-btn"
              onClick={() => setCurrentTab('shop')}
              className="flex items-center gap-3 text-left group focus:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 flex items-center justify-center text-zinc-950 font-black shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform">
                <Store className="w-5 h-5 text-zinc-950 stroke-[2.5]" />
              </div>
              <div>
                <div className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                  AURORA <span className="text-orange-400 font-medium text-xs px-1.5 py-0.5 rounded bg-orange-500/10 border border-orange-500/30">STORE</span>
                </div>
                <p className="text-[11px] text-zinc-400 font-normal leading-tight hidden sm:block">Full-Stack Commerce Hub</p>
              </div>
            </button>

            {/* Navigation Tabs */}
            <nav id="header-nav-tabs" className="hidden md:flex items-center gap-1 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
              <button
                id="nav-tab-shop"
                onClick={() => setCurrentTab('shop')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  currentTab === 'shop'
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
              >
                <Store className="w-3.5 h-3.5 text-orange-400" />
                Store Catalog
              </button>

              <button
                id="nav-tab-tracking"
                onClick={() => setCurrentTab('tracking')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  currentTab === 'tracking'
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
              >
                <Package className="w-3.5 h-3.5 text-blue-400" />
                Track Orders
              </button>

              <button
                id="nav-tab-admin"
                onClick={() => setCurrentTab('admin')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  currentTab === 'admin'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
                    : 'text-zinc-400 hover:text-amber-300 hover:bg-zinc-800/50'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                Admin Portal
                {isAdmin && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                )}
              </button>
            </nav>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md hidden lg:block">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                id="global-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, headphones, gear..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9.5 pr-4 py-2 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/40 transition-colors"
              />
              {searchQuery && (
                <button
                  id="clear-search-btn"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs font-mono"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-3">

            {/* Fast 1-Click Role Switcher */}
            <div className="hidden sm:flex items-center gap-1.5 bg-zinc-900/80 border border-zinc-800 p-1 rounded-xl">
              <button
                id="role-switch-user-btn"
                onClick={() => quickSwitchAccount('user')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  !isAdmin
                    ? 'bg-orange-500 text-zinc-950 font-bold shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
                title="Switch to Customer Mode (Alex Rivera)"
              >
                Customer
              </button>
              <button
                id="role-switch-admin-btn"
                onClick={() => quickSwitchAccount('admin')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  isAdmin
                    ? 'bg-amber-400 text-zinc-950 font-bold shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
                title="Switch to Store Admin Mode (Sarah Chen)"
              >
                <ShieldCheck className="w-3 h-3" />
                Admin
              </button>
            </div>

            {/* Cart Trigger Button */}
            <button
              id="cart-drawer-trigger-btn"
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-200 transition-colors"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 text-orange-400" />
                {itemCount > 0 && (
                  <span
                    id="cart-badge-count"
                    className="absolute -top-2 -right-2.5 bg-orange-500 text-zinc-950 text-[10px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-md animate-in fade-in"
                  >
                    {itemCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline font-mono text-zinc-300">
                ${subtotal.toFixed(2)}
              </span>
            </button>

            {/* User Profile / Auth */}
            <div className="relative">
              {user ? (
                <div className="relative">
                  <button
                    id="user-profile-menu-btn"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-colors"
                  >
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                      alt={user.name}
                      className="w-8 h-8 rounded-full bg-zinc-800 object-cover border border-zinc-700"
                    />
                    <div className="hidden xl:block text-left">
                      <p className="text-xs font-semibold leading-tight text-zinc-200 truncate max-w-[120px]">{user.name}</p>
                      <p className="text-[10px] text-zinc-400 capitalize">{user.role}</p>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-400 hidden sm:block" />
                  </button>

                  {userMenuOpen && (
                    <div
                      id="user-dropdown-menu"
                      className="absolute right-0 mt-2 w-64 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-2 z-50 text-xs"
                      onMouseLeave={() => setUserMenuOpen(false)}
                    >
                      <div className="p-3 border-b border-zinc-800">
                        <p className="font-bold text-zinc-100 text-sm truncate">{user.name}</p>
                        <p className="text-zinc-400 text-[11px] truncate">{user.email}</p>
                        <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-800 text-[10px] font-mono text-orange-400 border border-zinc-700">
                          Role: {user.role.toUpperCase()}
                        </div>
                      </div>

                      <div className="py-1">
                        <button
                          id="menu-track-orders-btn"
                          onClick={() => {
                            setCurrentTab('tracking');
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-300 hover:bg-zinc-800 rounded-lg text-left transition-colors"
                        >
                          <Package className="w-4 h-4 text-blue-400" />
                          My Orders & Live Tracking
                        </button>

                        <button
                          id="menu-admin-portal-btn"
                          onClick={() => {
                            setCurrentTab('admin');
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-300 hover:bg-zinc-800 rounded-lg text-left transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-amber-400" />
                          Store Admin Dashboard
                        </button>

                        <button
                          id="menu-switch-role-btn"
                          onClick={() => {
                            quickSwitchAccount(isAdmin ? 'user' : 'admin');
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-300 hover:bg-zinc-800 rounded-lg text-left transition-colors"
                        >
                          <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
                          Switch to {isAdmin ? 'Customer' : 'Admin'} Mode
                        </button>
                      </div>

                      <div className="pt-1 border-t border-zinc-800">
                        <button
                          id="menu-logout-btn"
                          onClick={() => {
                            logout();
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-400 hover:bg-rose-500/10 rounded-lg text-left transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  id="navbar-sign-in-btn"
                  onClick={onOpenAuthModal}
                  className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-zinc-950 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-orange-500/20"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  Sign In
                </button>
              )}
            </div>

          </div>
        </div>

        {/* Mobile Sub-Navigation */}
        <div className="flex md:hidden items-center justify-between pb-3 pt-1 border-t border-zinc-900 gap-2">
          <div className="flex items-center gap-1 flex-1">
            <button
              id="mobile-nav-shop"
              onClick={() => setCurrentTab('shop')}
              className={`flex-1 py-1.5 text-center text-xs font-medium rounded-lg ${
                currentTab === 'shop' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
              }`}
            >
              Shop
            </button>
            <button
              id="mobile-nav-tracking"
              onClick={() => setCurrentTab('tracking')}
              className={`flex-1 py-1.5 text-center text-xs font-medium rounded-lg ${
                currentTab === 'tracking' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
              }`}
            >
              Tracking
            </button>
            <button
              id="mobile-nav-admin"
              onClick={() => setCurrentTab('admin')}
              className={`flex-1 py-1.5 text-center text-xs font-medium rounded-lg ${
                currentTab === 'admin' ? 'bg-amber-500/20 text-amber-300' : 'text-zinc-400'
              }`}
            >
              Admin
            </button>
          </div>
        </div>

      </div>
    </header>
  );
};
