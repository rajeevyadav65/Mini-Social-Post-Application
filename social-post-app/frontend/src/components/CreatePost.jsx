import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, IconButton, Stack, TextField, Typography } from '@mui/material';
import { AddPhotoAlternateOutlined, Close, Send } from '@mui/icons-material';
import { compressImage } from '../image.js';

export default function CreatePost({ onCreate }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const pickImage = async (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // allow picking the same file again
    if (!file) return;
    try {
      setImage(await compressImage(file));
      setError('');
    } catch {
      setError('Could not read that image');
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onCreate({ text, image });
      setText('');
      setImage('');
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <Card variant="outlined">
      <CardContent component="form" onSubmit={submit}>
        <Stack spacing={1.5}>
          <Typography component="h2" fontWeight={700}>Create post</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            multiline
            minRows={2}
            variant="standard"
            disabled={busy}
            placeholder="What's on your mind?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 2000, 'aria-label': 'Post text' } }}
          />
          {image && (
            <Box sx={{ position: 'relative' }}>
              <Box component="img" src={image} alt="Selected upload" sx={{ width: '100%', maxHeight: 300, objectFit: 'contain', borderRadius: 2 }} />
              <IconButton aria-label="Remove image" onClick={() => setImage('')} sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper', '&:hover': { bgcolor: 'grey.200' } }}>
                <Close />
              </IconButton>
            </Box>
          )}
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button component="label" startIcon={<AddPhotoAlternateOutlined />}>
              Photo
              <input type="file" accept="image/*" hidden onChange={pickImage} />
            </Button>
            <Button type="submit" variant="contained" endIcon={<Send />} disabled={busy || (!text.trim() && !image)} sx={{ borderRadius: 5 }}>
              {busy ? 'Posting…' : 'Post'}
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
