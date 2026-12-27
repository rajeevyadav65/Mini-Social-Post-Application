import { memo, useState } from 'react';
import { Box, Button, Card, CardActions, CardContent, CardHeader, Collapse, Stack, TextField, Typography } from '@mui/material';
import { ChatBubbleOutlineOutlined, Favorite, FavoriteBorder } from '@mui/icons-material';
import UserAvatar from './UserAvatar.jsx';

const formatDate = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

// memo: liking one post does not re-render the whole feed.
function PostCard({ post, username, onLike, onComment }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const liked = post.likes.includes(username);

  const submit = async (event) => {
    event.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    if (await onComment(post._id, text)) setText('');
    setBusy(false);
  };

  return (
    <Card variant="outlined" component="article">
      <CardHeader
        avatar={<UserAvatar name={post.username} />}
        title={<Typography fontWeight={700}>{post.username}</Typography>}
        subheader={formatDate(post.createdAt)}
      />
      {post.text && (
        <CardContent sx={{ pt: 0 }}>
          <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.text}</Typography>
        </CardContent>
      )}
      {post.image && (
        <Box component="img" src={post.image} alt={`Posted by ${post.username}`} loading="lazy" sx={{ display: 'block', width: '100%', maxHeight: 500, objectFit: 'contain', bgcolor: 'grey.100' }} />
      )}
      <CardActions sx={{ justifyContent: 'space-around', borderTop: 1, borderColor: 'divider' }}>
        <Button color={liked ? 'error' : 'inherit'} startIcon={liked ? <Favorite /> : <FavoriteBorder />} onClick={() => onLike(post._id)} aria-pressed={liked}>
          {post.likes.length} {post.likes.length === 1 ? 'Like' : 'Likes'}
        </Button>
        <Button color="inherit" startIcon={<ChatBubbleOutlineOutlined />} onClick={() => setOpen(!open)} aria-expanded={open}>
          {post.comments.length} {post.comments.length === 1 ? 'Comment' : 'Comments'}
        </Button>
      </CardActions>
      {post.likes.length > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ px: 2, pb: 1, overflowWrap: 'anywhere' }}>
          Liked by {post.likes.slice(0, 3).join(', ')}
          {post.likes.length > 3 && ` and ${post.likes.length - 3} more`}
        </Typography>
      )}
      <Collapse in={open} unmountOnExit>
        <Stack spacing={1.5} sx={{ p: 2, pt: 1 }}>
          {post.comments.map((c) => (
            <Box key={c._id} sx={{ display: 'flex', gap: 1 }}>
              <UserAvatar name={c.username} size={28} />
              <Box sx={{ bgcolor: 'grey.100', borderRadius: 2, px: 1.5, py: 0.75, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={700}>{c.username}</Typography>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{c.text}</Typography>
              </Box>
            </Box>
          ))}
          <Box component="form" onSubmit={submit} sx={{ display: 'flex', gap: 1 }}>
            <TextField size="small" fullWidth placeholder="Write a comment…" value={text} onChange={(e) => setText(e.target.value)} slotProps={{ htmlInput: { maxLength: 500, 'aria-label': 'Comment' } }} />
            <Button type="submit" variant="contained" disabled={busy || !text.trim()}>Send</Button>
          </Box>
        </Stack>
      </Collapse>
    </Card>
  );
}

export default memo(PostCard);
