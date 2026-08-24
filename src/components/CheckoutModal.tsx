import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api/client';
import { Order } from '../types';
import confetti from 'canvas-confetti';
import {
  X,
  CreditCard,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  Smartphone,
  Banknote
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderSuccess
}) => {
  const { user } = useAuth();
  const {
    items,
    subtotal,
    discountAmount,
    coupon,
    shippingMethod,
    setShippingMethod,
    shippingCost,
    tax,
    total,
    clearCart
  } = useCart();
  const { showToast } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Address form
  const [fullName, setFullName] = useState<string>(user?.name || 'Alex Rivera');
  const [email, setEmail] = useState<string>(user?.email || 'alex@example.com');
  const [phone, setPhone] = useState<string>('+1 (555) 438-9210');
  const [street, setStreet] = useState<string>('742 Evergreen Terrace, Apt 4B');
  const [city, setCity] = useState<string>('San Francisco');
  const [state, setState] = useState<string>('CA');
  const [zipCode, setZipCode] = useState<string>('94107');
  const [country, setCountry] = useState<string>('United States');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'google_pay' | 'cod'>('card');
  const [cardNumber, setCardNumber] = useState<string>('4532 8910 2341 4242');
  const [cardExpiry, setCardExpiry] = useState<string>('12/28');
  const [cardCvc, setCardCvc] = useState<string>('883');
  const [cardName, setCardName] = useState<string>(fullName);

  if (!isOpen) return null;

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // safe fallback
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName || !street || !city || !zipCode) {
      showToast('error', 'Incomplete Address', 'Please fill out all required shipping fields.');
      setStep(1);
      return;
    }

    try {
      setIsSubmitting(true);

      const orderPayload = {
        userId: user?.id || 'usr_guest',
        userEmail: email,
        userName: fullName,
        items: items.map(item => ({
          productId: item.product.id,
          title: item.product.title,
          price: item.product.price,
          quantity: item.quantity,
          imageUrl: item.product.imageUrl,
          category: item.product.category
        })),
        shippingAddress: {
          fullName,
          street,
          city,
          state,
          zipCode,
          country,
          phone
        },
        shippingMethod,
        shippingCost,
        paymentMethod,
        subtotal,
        discountAmount,
        couponCode: coupon?.code,
        tax,
        total
      };

      const res = await api.placeOrder(orderPayload);
      triggerConfetti();
      showToast('success', 'Order Placed!', `Order #${res.order.id} is confirmed and preparing.`);
      clearCart();
      onClose();
      onOrderSuccess(res.order);
    } catch (err: any) {
      showToast('error', 'Checkout Error', err.message || 'Unable to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="checkout-modal-overlay"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in"
      onClick={onClose}
    >
      <div
        id="checkout-modal-container"
        className="relative bg-zinc-950 border border-zinc-800 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-hidden shadow-2xl flex flex-col text-white my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="p-5 sm:p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-base sm:text-lg text-white">Express Checkout</h2>
              <p className="text-xs text-zinc-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                256-bit Encrypted SSL Order Gateway
              </p>
            </div>
          </div>
          <button
            id="close-checkout-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Steps Progress Tabs */}
        <div className="grid grid-cols-3 bg-zinc-900 border-b border-zinc-800 text-xs font-semibold">
          <button
            id="step-tab-shipping"
            onClick={() => setStep(1)}
            className={`py-3 px-2 flex items-center justify-center gap-2 border-b-2 transition-colors ${
              step === 1 ? 'border-orange-500 text-orange-400 bg-orange-500/5' : 'border-transparent text-zinc-400'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-zinc-800 text-[11px] flex items-center justify-center font-bold">1</span>
            <span>Shipping Info</span>
          </button>

          <button
            id="step-tab-delivery"
            onClick={() => setStep(2)}
            className={`py-3 px-2 flex items-center justify-center gap-2 border-b-2 transition-colors ${
              step === 2 ? 'border-orange-500 text-orange-400 bg-orange-500/5' : 'border-transparent text-zinc-400'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-zinc-800 text-[11px] flex items-center justify-center font-bold">2</span>
            <span>Delivery Speed</span>
          </button>

          <button
            id="step-tab-payment"
            onClick={() => setStep(3)}
            className={`py-3 px-2 flex items-center justify-center gap-2 border-b-2 transition-colors ${
              step === 3 ? 'border-orange-500 text-orange-400 bg-orange-500/5' : 'border-transparent text-zinc-400'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-zinc-800 text-[11px] flex items-center justify-center font-bold">3</span>
            <span>Payment & Review</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handlePlaceOrder} className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* STEP 1: Shipping Address */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
                <Truck className="w-4 h-4 text-orange-400" />
                Recipient & Delivery Address
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Full Name</label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Email for Receipt</label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Street Address</label>
                  <input
                    id="checkout-street"
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">City</label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">State / Province</label>
                    <input
                      id="checkout-state"
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">ZIP / Postal</label>
                    <input
                      id="checkout-zip"
                      type="text"
                      required
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Country</label>
                  <input
                    id="checkout-country"
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Contact Phone</label>
                  <input
                    id="checkout-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  id="checkout-next-to-delivery-btn"
                  onClick={() => setStep(2)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs shadow-lg transition-colors"
                >
                  <span>Continue to Delivery Speed</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Delivery Speed */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in">
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
                <Truck className="w-4 h-4 text-orange-400" />
                Select Preferred Shipping Speed
              </h3>

              <div className="space-y-3">
                <label
                  onClick={() => setShippingMethod('standard')}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    shippingMethod === 'standard'
                      ? 'bg-orange-500/10 border-orange-500 text-white'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'standard'}
                      onChange={() => setShippingMethod('standard')}
                      className="accent-orange-500"
                    />
                    <div>
                      <p className="font-bold text-xs">Standard Ground Delivery (3-5 Business Days)</p>
                      <p className="text-[11px] text-zinc-400">Reliable carbon-neutral parcel shipping</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-xs">
                    {subtotal >= 75 ? 'FREE' : '$7.99'}
                  </span>
                </label>

                <label
                  onClick={() => setShippingMethod('express')}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    shippingMethod === 'express'
                      ? 'bg-orange-500/10 border-orange-500 text-white'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'express'}
                      onChange={() => setShippingMethod('express')}
                      className="accent-orange-500"
                    />
                    <div>
                      <p className="font-bold text-xs flex items-center gap-1.5">
                        Express Air Courier (1-2 Business Days)
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-orange-500/20 text-orange-400 font-normal">Popular</span>
                      </p>
                      <p className="text-[11px] text-zinc-400">Priority aircraft routing with real-time SMS alerts</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-xs">$15.00</span>
                </label>

                <label
                  onClick={() => setShippingMethod('priority')}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    shippingMethod === 'priority'
                      ? 'bg-orange-500/10 border-orange-500 text-white'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'priority'}
                      onChange={() => setShippingMethod('priority')}
                      className="accent-orange-500"
                    />
                    <div>
                      <p className="font-bold text-xs">Next Morning VIP Priority</p>
                      <p className="text-[11px] text-zinc-400">Guaranteed next-morning delivery before 10:30 AM</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-xs">$25.00</span>
                </label>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300 transition-colors"
                >
                  Back
                </button>
                <button
                  type="button"
                  id="checkout-next-to-payment-btn"
                  onClick={() => setStep(3)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs shadow-lg transition-colors"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Payment & Summary */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in">
              <div>
                <h3 className="text-sm font-bold text-zinc-200 mb-3 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-orange-400" />
                  Select Payment Method
                </h3>

                {/* Method selector buttons */}
                <div className="grid grid-cols-3 gap-2.5 mb-4">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-bold transition-all ${
                      paymentMethod === 'card'
                        ? 'bg-orange-500/10 border-orange-500 text-orange-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Credit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('apple_pay')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-bold transition-all ${
                      paymentMethod === 'apple_pay'
                        ? 'bg-orange-500/10 border-orange-500 text-orange-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Apple / Google Pay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-bold transition-all ${
                      paymentMethod === 'cod'
                        ? 'bg-orange-500/10 border-orange-500 text-orange-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Banknote className="w-4 h-4" />
                    <span>Cash on Delivery</span>
                  </button>
                </div>

                {/* Card input mockup */}
                {paymentMethod === 'card' && (
                  <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Cardholder Name</label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Card Number (Simulated)</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-2 text-xs text-white font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Expires (MM/YY)</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-2 text-xs text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Security CVC</label>
                        <input
                          type="text"
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-2 text-xs text-white font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'apple_pay' && (
                  <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-center text-xs text-zinc-300">
                    <p className="font-semibold text-white mb-1">Biometric Instant Pay Ready</p>
                    <p className="text-zinc-400 text-[11px]">Clicking "Authorize & Place Order" will authenticate with your saved biometric wallet.</p>
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-center text-xs text-zinc-300">
                    <p className="font-semibold text-white mb-1">Pay with Cash upon Courier Arrival</p>
                    <p className="text-zinc-400 text-[11px]">Please ensure exact cash or card machine payment is ready at delivery time.</p>
                  </div>
                )}
              </div>

              {/* Order Summary & Final Total */}
              <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-2 text-xs">
                <h4 className="font-bold text-zinc-200 mb-2">Order Final Breakdown</h4>
                
                <div className="flex justify-between text-zinc-400">
                  <span>Items Subtotal ({items.length} items)</span>
                  <span className="font-mono text-zinc-200">${subtotal.toFixed(2)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Discount Coupon ({coupon?.code})</span>
                    <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-zinc-400">
                  <span>Shipping Speed ({shippingMethod.toUpperCase()})</span>
                  <span className="font-mono text-zinc-200">
                    {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>

                <div className="flex justify-between text-zinc-400">
                  <span>Sales Tax (8%)</span>
                  <span className="font-mono text-zinc-200">${tax.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-zinc-800">
                  <span>Grand Total</span>
                  <span className="font-mono text-orange-400">${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  id="checkout-submit-order-btn"
                  disabled={isSubmitting || items.length === 0}
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-extrabold text-sm shadow-xl shadow-orange-500/20 transition-all disabled:opacity-40"
                >
                  {isSubmitting ? (
                    <span>Processing Order...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                      <span>Confirm & Place Order (${total.toFixed(2)})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </form>
      </div>
    </div>
  );
};
