// Signup, login and the JWT guard used by protected routes.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { User } from './models.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[a-z0-9_]{3,20}$/;

// Non-strings become '' so objects like {"$ne": null} never reach a query.
const str = (value) => (typeof value === 'string' ? value.trim() : '');

const session = (user) => ({
  token: jwt.sign({ username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  username: user.username,
});

export function requireAuth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer /, '');
    req.username = jwt.verify(token, process.env.JWT_SECRET).username;
    next();
  } catch {
    res.status(401).json({ message: 'Please log in again' });
  }
}

export function authRouter() {
  const router = Router();
  router.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, message: { message: 'Too many attempts, try later' } }));

  router.post('/signup', async (req, res) => {
    const username = str(req.body?.username).toLowerCase();
    const email = str(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!USERNAME.test(username)) return res.status(400).json({ message: 'Username: 3-20 letters, numbers or _' });
    if (!EMAIL.test(email)) return res.status(400).json({ message: 'Enter a valid email' });
    if (password.length < 6 || Buffer.byteLength(password) > 72) {
      return res.status(400).json({ message: 'Password must be 6-72 characters' });
    }

    try {
      const user = await User.create({ username, email, passwordHash: await bcrypt.hash(password, 10) });
      res.status(201).json(session(user));
    } catch (err) {
      if (err.code === 11000) return res.status(409).json({ message: 'Email or username already taken' });
      throw err;
    }
  });

  router.post('/login', async (req, res) => {
    const email = str(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const user = email && (await User.findOne({ email }));
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Wrong email or password' });
    }
    res.json(session(user));
  });

  return router;
}
