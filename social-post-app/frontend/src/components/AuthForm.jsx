import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material';
import { api } from '../api.js';

export default function AuthForm({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      onLogin(await api(isSignup ? '/auth/signup' : '/auth/login', { body }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2, background: 'linear-gradient(160deg, #0d47c9, #1b8ae8)' }}>
      <Card sx={{ width: '100%', maxWidth: 380 }}>
        <CardContent component="form" onSubmit={submit} sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Typography variant="h5" component="h1" fontWeight={700} textAlign="center">
              {isSignup ? 'Create account' : 'Welcome back'}
            </Typography>
            {error && <Alert severity="error">{error}</Alert>}
            {isSignup && <TextField name="username" label="Username" required autoComplete="username" />}
            <TextField name="email" type="email" label="Email" required autoComplete="email" />
            <TextField name="password" type="password" label="Password" required autoComplete={isSignup ? 'new-password' : 'current-password'} />
            <Button type="submit" variant="contained" size="large" disabled={busy}>
              {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
            </Button>
            <Button onClick={() => { setIsSignup(!isSignup); setError(''); }}>
              {isSignup ? 'Have an account? Log in' : 'New here? Create an account'}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
