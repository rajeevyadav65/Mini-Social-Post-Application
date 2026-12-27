import { useState } from 'react';
import { AppBar, Button, Container, Toolbar, Typography } from '@mui/material';
import AuthForm from './components/AuthForm.jsx';
import Feed from './components/Feed.jsx';
import UserAvatar from './components/UserAvatar.jsx';

const load = () => {
  try {
    return JSON.parse(localStorage.getItem('session'));
  } catch {
    return null;
  }
};

export default function App() {
  const [session, setSession] = useState(load);

  const login = (next) => {
    localStorage.setItem('session', JSON.stringify(next));
    setSession(next);
  };
  const logout = () => {
    localStorage.removeItem('session');
    setSession(null);
  };

  if (!session) return <AuthForm onLogin={login} />;

  return (
    <>
      <AppBar position="sticky" elevation={0}>
        <Container maxWidth="sm" disableGutters>
          <Toolbar sx={{ gap: 1.5 }}>
            <Typography variant="h6" component="h1" fontWeight={700} sx={{ flexGrow: 1 }}>
              Social
            </Typography>
            <UserAvatar name={session.username} size={32} />
            <Button color="inherit" onClick={logout}>
              Logout
            </Button>
          </Toolbar>
        </Container>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 2, px: { xs: 1.5, sm: 3 } }}>
        <Feed session={session} onExpired={logout} />
      </Container>
    </>
  );
}
