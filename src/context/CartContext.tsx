import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';
import { CartItem, Product, Coupon } from '../types';
import { api } from '../api/client';
import { useToast } from './ToastContext';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  shippingMethod: 'standard' | 'express' | 'priority';
  shippingCost: number;
  tax: number;
  total: number;
  coupon: Coupon | null;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => boolean;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  setShippingMethod: (method: 'standard' | 'express' | 'priority') => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_CART_KEY = 'store_cart_items';
const STORAGE_COUPON_KEY = 'store_cart_coupon';

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express' | 'priority'>('standard');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const { showToast } = useToast();

  // Load from local storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_CART_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
      const storedCoupon = localStorage.getItem(STORAGE_COUPON_KEY);
      if (storedCoupon) {
        setCoupon(JSON.parse(storedCoupon));
      }
    } catch (err) {
      console.error('Failed to load cart from storage:', err);
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (coupon) {
      localStorage.setItem(STORAGE_COUPON_KEY, JSON.stringify(coupon));
    } else {
      localStorage.removeItem(STORAGE_COUPON_KEY);
    }
  }, [coupon]);

  const itemCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const subtotal = useMemo(() => {
    const sum = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    return Number(sum.toFixed(2));
  }, [items]);

  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    if (coupon.minSpend && subtotal < coupon.minSpend) return 0;

    if (coupon.discountType === 'percentage') {
      return Number(((subtotal * coupon.discountValue) / 100).toFixed(2));
    } else {
      return Number(Math.min(coupon.discountValue, subtotal).toFixed(2));
    }
  }, [coupon, subtotal]);

  const shippingCost = useMemo(() => {
    if (items.length === 0) return 0;
    if (shippingMethod === 'express') return 15.00;
    if (shippingMethod === 'priority') return 25.00;
    // Standard is free if subtotal > $75 or coupon applies
    return subtotal >= 75 ? 0 : 7.99;
  }, [items.length, shippingMethod, subtotal]);

  const tax = useMemo(() => {
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    return Number((taxableAmount * 0.08).toFixed(2)); // 8% sales tax
  }, [subtotal, discountAmount]);

  const total = useMemo(() => {
    const t = Math.max(0, subtotal - discountAmount + shippingCost + tax);
    return Number(t.toFixed(2));
  }, [subtotal, discountAmount, shippingCost, tax]);

  const addToCart = useCallback((product: Product, quantity: number = 1): boolean => {
    if (product.stock <= 0) {
      showToast('warning', 'Out of Stock', `"${product.title}" is currently out of stock.`);
      return false;
    }

    setItems(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty > product.stock) {
          showToast('warning', 'Stock Limit Reached', `Only ${product.stock} units available.`);
          return prev;
        }
        showToast('success', 'Cart Updated', `Increased quantity of ${product.title} to ${newQty}`);
        return prev.map(i => i.product.id === product.id ? { ...i, quantity: newQty } : i);
      } else {
        const addQty = Math.min(quantity, product.stock);
        showToast('success', 'Added to Cart', `Added ${product.title} to your bag`);
        return [...prev, { product, quantity: addQty }];
      }
    });

    return true;
  }, [showToast]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setItems(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const clamped = Math.min(quantity, item.product.stock);
          return { ...item, quantity: clamped };
        }
        return item;
      });
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems(prev => {
      const item = prev.find(i => i.product.id === productId);
      if (item) {
        showToast('info', 'Item Removed', `Removed ${item.product.title} from cart`);
      }
      return prev.filter(i => i.product.id !== productId);
    });
  }, [showToast]);

  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
    localStorage.removeItem(STORAGE_CART_KEY);
    localStorage.removeItem(STORAGE_COUPON_KEY);
  }, []);

  const applyCoupon = async (code: string): Promise<boolean> => {
    if (!code.trim()) {
      showToast('warning', 'Empty Code', 'Please enter a coupon code');
      return false;
    }

    try {
      const res = await api.validateCoupon(code.trim(), subtotal);
      setCoupon(res.coupon);
      showToast('success', 'Coupon Applied!', res.message);
      return true;
    } catch (err: any) {
      showToast('error', 'Invalid Coupon', err.message || 'Coupon could not be applied');
      return false;
    }
  };

  const removeCoupon = useCallback(() => {
    setCoupon(null);
    showToast('info', 'Coupon Removed', 'Discount coupon was removed');
  }, [showToast]);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        discountAmount,
        shippingMethod,
        shippingCost,
        tax,
        total,
        coupon,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        setShippingMethod
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
