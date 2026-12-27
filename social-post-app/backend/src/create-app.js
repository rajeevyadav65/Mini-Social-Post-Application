import express from 'express';
import cors from 'cors';
import { authRouter } from './auth.js';
import { postsRouter } from './posts.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1); // Render sits behind a proxy; needed for per-client rate limiting
  app.use(cors({ origin: process.env.CLIENT_URL?.split(',') ?? '*' }));
  app.use(express.json({ limit: '3mb' }));

  app.get('/', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRouter());
  app.use('/api/posts', postsRouter());

  // Last resort handler: log the detail, send the client a safe message.
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ message: status === 413 ? 'Image is too large' : 'Something went wrong' });
  });

  return app;
}
