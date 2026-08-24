import { Router, Request, Response } from 'express';
import { db } from '../db.js';

export const authRouter = Router();

// Login
authRouter.post('/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const user = db.getUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'User not found with this email' });
  }

  // In this store demo, demo accounts log in effortlessly (any password accepted for demo ease)
  const token = `tok_${user.id}_${Date.now()}`;
  return res.json({
    user,
    token,
    message: 'Signed in successfully'
  });
});

// Register
authRouter.post('/register', (req: Request, res: Response) => {
  const { name, email, role } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const existing = db.getUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const userRole = role === 'admin' ? 'admin' : 'user';
  const newUser = db.createUser({
    name,
    email,
    role: userRole,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`
  });

  const token = `tok_${newUser.id}_${Date.now()}`;
  return res.status(201).json({
    user: newUser,
    token,
    message: 'Account created successfully'
  });
});

// Get current logged-in user info (or demo fast-switch list)
authRouter.get('/me', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.replace('Bearer ', '');
  const match = token.match(/^tok_([^_]+_[^_]+(?:_[^_]+)?)_/);
  const userId = match ? match[1] : null;

  if (!userId) {
    return res.status(401).json({ error: 'Invalid token structure' });
  }

  const user = db.getUserById(userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.json({ user });
});

// Fast quick-switch demo accounts list
authRouter.get('/demo-accounts', (_req: Request, res: Response) => {
  const users = db.getUsers();
  return res.json({ users });
});
