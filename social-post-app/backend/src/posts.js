// Feed (public), create post, like and comment (login required).
import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { Post } from './models.js';
import { requireAuth } from './auth.js';

const IMAGE = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+=*$/;
const MAX_IMAGE_CHARS = 2_000_000; // about 1.5 MB of image
const MAX_PAGE_BYTES = 4 * 1024 * 1024;

const checkId = (req, res, next) =>
  isValidObjectId(req.params.id) ? next() : res.status(404).json({ message: 'Post not found' });

export function postsRouter() {
  const router = Router();
  router.get('/', async (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 20);
    const { before } = req.query;
    const filter = typeof before === 'string' && isValidObjectId(before) ? { _id: { $lt: before } } : {};
    const found = await Post.find(filter).sort({ _id: -1 }).limit(limit + 1).lean();
    let bytes = 0;
    const posts = found.slice(0, limit).filter((post, index) => {
      bytes += Buffer.byteLength(JSON.stringify(post));
      return bytes <= MAX_PAGE_BYTES || index === 0;
    });
    res.json({ posts, nextCursor: found.length > posts.length ? posts.at(-1)._id : null });
  });

  router.post('/', requireAuth, async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const image = typeof req.body?.image === 'string' ? req.body.image : '';
    if (!text && !image) return res.status(400).json({ message: 'Add some text or an image' });
    if (text.length > 2000) return res.status(400).json({ message: 'Text is too long' });
    if (image && (image.length > MAX_IMAGE_CHARS || !IMAGE.test(image))) {
      return res.status(400).json({ message: 'Image is invalid or too large' });
    }
    res.status(201).json(await Post.create({ username: req.username, text, image }));
  });

  router.post('/:id/like', requireAuth, checkId, async (req, res) => {
    const { id } = req.params;
    const post =
      (await Post.findOneAndUpdate({ _id: id, likes: req.username }, { $pull: { likes: req.username } }, { new: true })) ??
      (await Post.findByIdAndUpdate(id, { $addToSet: { likes: req.username } }, { new: true }));
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ likes: post.likes });
  });

  router.post('/:id/comments', requireAuth, checkId, async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text || text.length > 500) return res.status(400).json({ message: 'Comment must be 1-500 characters' });
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { username: req.username, text } } },
      { new: true },
    );
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.status(201).json({ comments: post.comments });
  });
  return router;
}