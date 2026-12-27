import { Avatar } from '@mui/material';

export default function UserAvatar({ name, size = 40 }) {
  return (
    <Avatar sx={{ width: size, height: size, bgcolor: 'secondary.main', fontSize: size * 0.45 }}>
      {name[0].toUpperCase()}
    </Avatar>
  );
}
