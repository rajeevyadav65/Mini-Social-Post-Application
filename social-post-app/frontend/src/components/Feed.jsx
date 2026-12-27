import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { api } from '../api.js';
import CreatePost from './CreatePost.jsx';
import PostCard from './PostCard.jsx';

export default function Feed({ session, onExpired }) {
  const { token, username } = session;
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const pendingLikes = useRef(new Set());

  const loadPage = useCallback(async (before) => {
    setLoading(true);
    setError('');
    try {
      const data = await api(`/posts${before ? `?before=${before}` : ''}`);
      // Merge by id so a repeated request never duplicates posts.
      setPosts((old) => {
        const seen = new Set(old.map((p) => p._id));
        return [...old, ...data.posts.filter((p) => !seen.has(p._id))];
      });
      setCursor(data.nextCursor);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  // Runs a logged-in request and signs the user out if the token has expired.
  const send = useCallback(
    async (path, body) => {
      try {
        return await api(path, { body, token });
      } catch (err) {
        if (err.status === 401) onExpired();
        throw err;
      }
    },
    [token, onExpired],
  );

  const update = useCallback((id, change) => setPosts((old) => old.map((p) => (p._id === id ? { ...p, ...change(p) } : p))), []);

  const create = async (body) => {
    const post = await send('/posts', body);
    setPosts((old) => [post, ...old]);
  };

  // Optimistic: flip the heart at once, then sync with the server (or undo).
  const like = useCallback(
    async (id) => {
      if (pendingLikes.current.has(id)) return;
      pendingLikes.current.add(id);
      const toggle = (p) => ({ likes: p.likes.includes(username) ? p.likes.filter((u) => u !== username) : [...p.likes, username] });
      update(id, toggle);
      try {
        const { likes } = await send(`/posts/${id}/like`, {});
        update(id, () => ({ likes }));
      } catch (err) {
        update(id, toggle);
        setError(err.message);
      }
      pendingLikes.current.delete(id);
    },
    [username, send, update],
  );

  const comment = useCallback(
    async (id, text) => {
      try {
        const { comments } = await send(`/posts/${id}/comments`, { text });
        update(id, () => ({ comments }));
        return true;
      } catch (err) {
        setError(err.message);
        return false;
      }
    },
    [send, update],
  );

  return (
    <Stack spacing={2}>
      <CreatePost onCreate={create} />
      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ position: 'sticky', top: 72, zIndex: 1 }}>
          {error}
        </Alert>
      )}
      {posts.map((post) => (
        <PostCard key={post._id} post={post} username={username} onLike={like} onComment={comment} />
      ))}
      {loading && <CircularProgress sx={{ alignSelf: 'center' }} aria-label="Loading posts" />}
      {!loading && !posts.length && !error && <Typography textAlign="center" color="text.secondary">No posts yet. Be the first!</Typography>}
      {!loading && (cursor || (error && !posts.length)) && <Button onClick={() => loadPage(cursor)}>{cursor ? 'Load more' : 'Retry'}</Button>}
    </Stack>
  );
}
