import { Router, Request, Response } from 'express';
import { db } from '../db.js';

export const adminRouter = Router();

// Admin Analytics & KPIs
adminRouter.get('/analytics', (_req: Request, res: Response) => {
  const stats = db.getAdminStats();
  return res.json({ stats });
});

// Category list
adminRouter.get('/categories', (_req: Request, res: Response) => {
  const categories = db.getCategories();
  return res.json({ categories });
});

// Reset demo database to defaults
adminRouter.post('/reset-demo', (_req: Request, res: Response) => {
  db.resetToDefaults();
  return res.json({ message: 'Store database reset to fresh demo catalog successfully' });
});
