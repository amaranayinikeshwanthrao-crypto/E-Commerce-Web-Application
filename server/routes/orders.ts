import { Router, Request, Response } from 'express';
import { db } from '../db.js';
import { OrderStatus } from '../../src/types.js';

export const ordersRouter = Router();

// Validate Coupon
ordersRouter.post('/validate-coupon', (req: Request, res: Response) => {
  const { code, subtotal } = req.body;
  if (!code) {
    return res.status(400).json({ error: 'Coupon code is required' });
  }

  const coupon = db.getCoupon(code);
  if (!coupon) {
    return res.status(404).json({ error: 'Invalid discount coupon code' });
  }

  if (coupon.minSpend && Number(subtotal || 0) < coupon.minSpend) {
    return res.status(400).json({
      error: `Coupon requires a minimum spend of $${coupon.minSpend.toFixed(2)}`
    });
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = ((subtotal || 0) * coupon.discountValue) / 100;
  } else {
    discountAmount = Math.min(coupon.discountValue, subtotal || 0);
  }

  return res.json({
    coupon,
    discountAmount: Number(discountAmount.toFixed(2)),
    message: `Coupon "${coupon.code}" applied: ${coupon.description}`
  });
});

// Get orders list (Users see their own, Admin sees all)
ordersRouter.get('/', (req: Request, res: Response) => {
  const { userId, role, status, search } = req.query;

  let orders = db.getOrders(userId ? String(userId) : undefined, role ? String(role) : undefined);

  if (status && status !== 'all') {
    orders = orders.filter(o => o.status === status);
  }

  if (search) {
    const q = String(search).toLowerCase().trim();
    orders = orders.filter(o =>
      o.id.toLowerCase().includes(q) ||
      o.userEmail.toLowerCase().includes(q) ||
      o.userName.toLowerCase().includes(q) ||
      o.trackingNumber?.toLowerCase().includes(q)
    );
  }

  return res.json({ orders, total: orders.length });
});

// Get single order with tracking detail
ordersRouter.get('/:id', (req: Request, res: Response) => {
  const order = db.getOrderById(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  return res.json({ order });
});

// Place new order
ordersRouter.post('/', (req: Request, res: Response) => {
  const {
    userId,
    userEmail,
    userName,
    items,
    shippingAddress,
    shippingMethod,
    shippingCost,
    paymentMethod,
    subtotal,
    discountAmount,
    couponCode,
    tax,
    total
  } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item' });
  }

  if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.street || !shippingAddress.city) {
    return res.status(400).json({ error: 'Complete shipping address is required' });
  }

  // Verify stock availability
  for (const item of items) {
    const product = db.getProductById(item.productId);
    if (!product) {
      return res.status(400).json({ error: `Product "${item.title}" no longer exists` });
    }
    if (product.stock < item.quantity) {
      return res.status(400).json({
        error: `Insufficient stock for "${product.title}". Only ${product.stock} left in stock.`
      });
    }
  }

  const newOrder = db.createOrder({
    userId: userId || 'usr_guest',
    userEmail: userEmail || 'guest@example.com',
    userName: userName || shippingAddress.fullName || 'Valued Customer',
    items,
    shippingAddress,
    shippingMethod: shippingMethod || 'standard',
    shippingCost: Number(shippingCost || 0),
    paymentMethod: paymentMethod || 'card',
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
    subtotal: Number(subtotal || 0),
    discountAmount: Number(discountAmount || 0),
    couponCode: couponCode || undefined,
    tax: Number(tax || 0),
    total: Number(total || 0),
    status: 'pending'
  });

  return res.status(201).json({
    order: newOrder,
    message: `Order #${newOrder.id} successfully placed!`
  });
});

// Admin: Update order status & tracking
ordersRouter.patch('/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, trackingNumber, carrier, adminNotes } = req.body;

  const validStatuses: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid order status' });
  }

  const updatedOrder = db.updateOrderStatus(id, status, trackingNumber, carrier, adminNotes);
  if (!updatedOrder) {
    return res.status(404).json({ error: 'Order not found' });
  }

  return res.json({
    order: updatedOrder,
    message: `Order #${id} status updated to ${status.toUpperCase()}`
  });
});

// User or Admin: Cancel order
ordersRouter.post('/:id/cancel', (req: Request, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body;

  const order = db.cancelOrder(id, reason);
  if (!order) {
    return res.status(400).json({ error: 'Order cannot be cancelled or was not found' });
  }

  return res.json({
    order,
    message: `Order #${id} has been cancelled and items returned to inventory`
  });
});
