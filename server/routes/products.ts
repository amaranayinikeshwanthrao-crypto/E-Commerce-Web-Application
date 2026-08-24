import { Router, Request, Response } from 'express';
import { db } from '../db.js';

export const productsRouter = Router();

// Get product catalog with search & filters
productsRouter.get('/', (req: Request, res: Response) => {
  const { category, search, minPrice, maxPrice, inStockOnly, sort } = req.query;

  const products = db.getProducts({
    category: category ? String(category) : undefined,
    search: search ? String(search) : undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    inStockOnly: inStockOnly === 'true',
    sort: sort as any
  });

  return res.json({ products, total: products.length });
});

// Get single product details
productsRouter.get('/:id', (req: Request, res: Response) => {
  const product = db.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  return res.json({ product });
});

// Admin: Create new product
productsRouter.post('/', (req: Request, res: Response) => {
  const { title, description, price, originalPrice, category, imageUrl, additionalImages, stock, featured, specs, tags } = req.body;

  if (!title || !price || !category || !imageUrl) {
    return res.status(400).json({ error: 'Title, price, category, and image URL are required' });
  }

  const newProduct = db.createProduct({
    title,
    description: description || '',
    price: Number(price),
    originalPrice: originalPrice ? Number(originalPrice) : undefined,
    category,
    imageUrl,
    additionalImages: Array.isArray(additionalImages) ? additionalImages : [],
    stock: stock !== undefined ? Number(stock) : 10,
    featured: Boolean(featured),
    specs: specs || {},
    tags: Array.isArray(tags) ? tags : []
  });

  return res.status(201).json({ product: newProduct, message: 'Product created successfully' });
});

// Admin: Update product
productsRouter.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updateData = req.body;

  if (updateData.price !== undefined) updateData.price = Number(updateData.price);
  if (updateData.stock !== undefined) updateData.stock = Number(updateData.stock);
  if (updateData.originalPrice !== undefined) updateData.originalPrice = Number(updateData.originalPrice);

  const updated = db.updateProduct(id, updateData);
  if (!updated) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json({ product: updated, message: 'Product updated successfully' });
});

// Admin: Delete product
productsRouter.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const deleted = db.deleteProduct(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Product not found' });
  }
  return res.json({ message: 'Product deleted successfully' });
});

// User: Add product review
productsRouter.post('/:id/review', (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId, userName, rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5' });
  }
  if (!comment || !comment.trim()) {
    return res.status(400).json({ error: 'Review comment cannot be empty' });
  }

  const updated = db.addProductReview(id, {
    userId: userId || 'usr_anonymous',
    userName: userName || 'Verified Buyer',
    rating: Number(rating),
    comment: comment.trim()
  });

  if (!updated) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json({ product: updated, message: 'Review added successfully' });
});
