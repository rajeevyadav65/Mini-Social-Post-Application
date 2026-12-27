# Mini Social Post App

Sign up, post text and/or an image, browse a public feed, like and comment. UI inspired by the TaskPlanet social page.

**Stack:** React (Vite) + Material UI, Node.js + Express, MongoDB (two collections: `users`, `posts`).

**Live demo:** _add Vercel link_ · **API:** _add Render link_

## Run locally
```bash
cd backend && cp .env.example .env   # add your MongoDB Atlas URI and a JWT secret
npm install && npm run dev

cd frontend && cp .env.example .env  # in a second terminal
npm install && npm run dev           # http://localhost:5173
```
`npm test` in `backend` runs the API test against an in-memory stand-in (no database needed).

## API
| Method | Route | Login | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | no | `{username, email, password}` |
| POST | /api/auth/login | no | `{email, password}` |
| GET | /api/posts?before=&limit= | no | feed, newest first |
| POST | /api/posts | yes | `{text?, image?}` |
| POST | /api/posts/:id/like | yes | toggle like |
| POST | /api/posts/:id/comments | yes | `{text}` |

## Design choices
- Cursor pagination, so new posts never cause repeated or skipped items.
- Images are resized in the browser and stored in MongoDB, keeping to two collections.
- Likes update instantly and roll back if the request fails.
- Passwords are hashed with bcrypt, sessions use JWT, auth routes are rate limited.

## Deploy
1. **Atlas:** create a free cluster and database user, allow network access from `0.0.0.0/0`, copy the connection string (add `/social` before the `?`).
2. **Render (Web Service):** root directory `backend`, build `npm install`, start `npm start`. Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`.
3. **Vercel:** root directory `frontend`, framework Vite. Set `VITE_API_URL` to the Render URL.
4. Set Render's `CLIENT_URL` to the Vercel URL (no trailing slash) and redeploy.
