import React, { useState } from 'react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api/client';
import {
  X,
  Star,
  ShoppingBag,
  ShieldCheck,
  Truck,
  RotateCcw,
  Plus,
  Minus,
  MessageSquarePlus,
  CheckCircle2
} from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onRefreshProduct?: (updatedProduct: Product) => void;
  onDirectCheckout?: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onRefreshProduct,
  onDirectCheckout
}) => {
  const { addToCart, setIsCartOpen } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'reviews'>('overview');

  // Review Form state
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);

  if (!product) return null;

  const currentImg = selectedImage || product.imageUrl;
  const allImages = [product.imageUrl, ...(product.additionalImages || [])];
  const isOutOfStock = product.stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
  };

  const handleInstantBuy = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    onClose();
    if (onDirectCheckout) {
      onDirectCheckout();
    } else {
      setIsCartOpen(true);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      showToast('warning', 'Empty Review', 'Please share your experience in the comment.');
      return;
    }

    try {
      setIsSubmittingReview(true);
      const res = await api.addReview(product.id, {
        userId: user?.id,
        userName: user?.name || 'Verified Buyer',
        rating: reviewRating,
        comment: reviewComment.trim()
      });

      showToast('success', 'Review Published!', 'Thank you for your valuable feedback.');
      setReviewComment('');
      if (onRefreshProduct) {
        onRefreshProduct(res.product);
      }
    } catch (err: any) {
      showToast('error', 'Review Failed', err.message || 'Could not submit review');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div
      id="product-detail-modal-overlay"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in"
      onClick={onClose}
    >
      <div
        id="product-detail-modal-container"
        className="relative bg-zinc-900 border border-zinc-800 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden shadow-2xl flex flex-col text-white my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Close Bar */}
        <div className="absolute top-4 right-4 z-20">
          <button
            id="close-product-detail-modal-btn"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-zinc-950/80 hover:bg-zinc-800 border border-zinc-700/80 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 sm:p-8 flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left: Image Gallery */}
          <div className="flex flex-col gap-4">
            <div className="aspect-square w-full rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 flex items-center justify-center">
              <img
                src={currentImg}
                alt={product.title}
                className="w-full h-full object-cover transition-all duration-300"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Thumbnail selector */}
            {allImages.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    id={`thumb-img-${idx}`}
                    onClick={() => setSelectedImage(img)}
                    className={`w-18 h-18 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      currentImg === img ? 'border-orange-500 scale-95' : 'border-zinc-800 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/80 text-[11px] text-zinc-400">
              <div className="flex items-center gap-2 p-2 rounded-xl bg-zinc-950/50 border border-zinc-800/60">
                <Truck className="w-4 h-4 text-orange-400 shrink-0" />
                <span>Fast Express Dispatch</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-zinc-950/50 border border-zinc-800/60">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>2-Year Warranty</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-zinc-950/50 border border-zinc-800/60">
                <RotateCcw className="w-4 h-4 text-blue-400 shrink-0" />
                <span>30-Day Free Return</span>
              </div>
            </div>
          </div>

          {/* Right: Product Details & Actions */}
          <div className="flex flex-col justify-between">
            <div>
              {/* Category & Tags */}
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/30 uppercase tracking-wide">
                  {product.category}
                </span>
                {product.tags?.map((tag, i) => (
                  <span key={i} className="text-[11px] text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded-md border border-zinc-700">
                    #{tag}
                  </span>
                ))}
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                {product.title}
              </h2>

              {/* Rating & Stock row */}
              <div className="flex items-center justify-between mt-3 pb-4 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <div className="flex items-center text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${star <= Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-zinc-200">{product.rating}</span>
                  <span className="text-xs text-zinc-500">({product.reviewCount} customer reviews)</span>
                </div>

                <div>
                  {isOutOfStock ? (
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      Out of Stock
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      In Stock ({product.stock} units available)
                    </span>
                  )}
                </div>
              </div>

              {/* Price & Savings */}
              <div className="my-5 flex items-baseline gap-3">
                <span className="text-3xl font-black text-white font-mono">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="text-base text-zinc-500 line-through font-mono">
                      ${product.originalPrice.toFixed(2)}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      Save ${(product.originalPrice - product.price).toFixed(2)} (
                      {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%)
                    </span>
                  </>
                )}
              </div>

              {/* Tab Switcher: Overview / Specs / Reviews */}
              <div className="flex items-center gap-2 border-b border-zinc-800 mb-4 text-xs font-semibold">
                <button
                  id="tab-btn-overview"
                  onClick={() => setActiveTab('overview')}
                  className={`pb-2.5 px-1 border-b-2 transition-colors ${
                    activeTab === 'overview' ? 'border-orange-500 text-orange-400' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Description
                </button>
                <button
                  id="tab-btn-specs"
                  onClick={() => setActiveTab('specs')}
                  className={`pb-2.5 px-1 border-b-2 transition-colors ${
                    activeTab === 'specs' ? 'border-orange-500 text-orange-400' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Technical Specs
                </button>
                <button
                  id="tab-btn-reviews"
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-2.5 px-1 border-b-2 transition-colors ${
                    activeTab === 'reviews' ? 'border-orange-500 text-orange-400' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Customer Reviews ({product.reviews?.length || 0})
                </button>
              </div>

              {/* Tab Content */}
              <div className="text-xs text-zinc-300 min-h-[140px]">
                {activeTab === 'overview' && (
                  <p className="leading-relaxed text-zinc-300 whitespace-pre-line">
                    {product.description}
                  </p>
                )}

                {activeTab === 'specs' && (
                  <div className="space-y-2">
                    {product.specs && Object.keys(product.specs).length > 0 ? (
                      Object.entries(product.specs).map(([k, v], idx) => (
                        <div key={idx} className="flex justify-between py-1.5 border-b border-zinc-800/60">
                          <span className="text-zinc-400 font-medium">{k}</span>
                          <span className="text-zinc-100 font-semibold">{v}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-zinc-500 italic">No specific technical specifications listed.</p>
                    )}
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
                    {/* Review submission box */}
                    <form onSubmit={handleSubmitReview} className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-zinc-200 flex items-center gap-1.5">
                          <MessageSquarePlus className="w-3.5 h-3.5 text-orange-400" />
                          Leave a Customer Review
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              type="button"
                              key={s}
                              onClick={() => setReviewRating(s)}
                              className="focus:outline-none"
                            >
                              <Star className={`w-4 h-4 ${s <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Write your verified product review here..."
                        rows={2}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={isSubmittingReview}
                          className="px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs transition-colors disabled:opacity-50"
                        >
                          {isSubmittingReview ? 'Submitting...' : 'Post Review'}
                        </button>
                      </div>
                    </form>

                    {/* Existing Reviews List */}
                    {product.reviews && product.reviews.length > 0 ? (
                      product.reviews.map((rev) => (
                        <div key={rev.id} className="p-3 bg-zinc-950/60 rounded-xl border border-zinc-800/80">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-zinc-100">{rev.userName}</span>
                              <span className="flex items-center gap-0.5 text-[10px] text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800">
                                <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                              </span>
                            </div>
                            <div className="flex items-center text-amber-400">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3 h-3 ${s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-700'}`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-zinc-300 text-xs leading-relaxed">{rev.comment}</p>
                          <p className="text-[10px] text-zinc-500 mt-1">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-zinc-500 text-center py-4">No reviews yet. Be the first to review this product!</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions: Quantity & Add to Cart */}
            <div className="pt-5 border-t border-zinc-800 mt-6 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                {/* Quantity Stepper */}
                <div className="flex items-center border border-zinc-700 bg-zinc-950 rounded-xl p-1">
                  <button
                    id="qty-minus-btn"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                    className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-300 disabled:opacity-30 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono font-bold text-sm text-white">
                    {quantity}
                  </span>
                  <button
                    id="qty-plus-btn"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock || isOutOfStock}
                    className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-300 disabled:opacity-30 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Add to Cart Button */}
                <button
                  id="modal-add-to-cart-btn"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-sm transition-all shadow-lg shadow-orange-500/20 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add {quantity > 1 ? `(${quantity})` : ''} to Cart • ${(product.price * quantity).toFixed(2)}
                </button>
              </div>

              {/* Instant Buy Now Button */}
              <button
                id="modal-instant-buy-btn"
                onClick={handleInstantBuy}
                disabled={isOutOfStock}
                className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs transition-colors border border-zinc-700 disabled:opacity-40"
              >
                Instant Checkout
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
