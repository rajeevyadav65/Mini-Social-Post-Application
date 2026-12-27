# Mini Social Post App

Sign up, post text and/or an image, browse a public feed, like and comment. UI inspired by the TaskPlanet social page.

Stack: React (Vite) + Material UI, Node.js + Express, MongoDB (two collections: users, posts).

Live demo: _add Vercel link_

## Run locally
From the backend folder, copy .env.example to .env, set MongoDB Atlas URI and JWT secret, then run npm install and npm run dev. In another terminal, from frontend, run npm install and npm run dev. The frontend forwards /api to port 5000. The backend npm test script uses an in-memory stand-in.

## API
| Method | Route | Login | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | no | username, email, password |
| POST | /api/auth/login | no | email, password |
| GET | /api/posts?before=&limit= | no | feed, newest first |
| POST | /api/posts | yes | text and/or image |
| POST | /api/posts/:id/like | yes | toggle like |
| POST | /api/posts/:id/comments | yes | comment text |

## Deploy
One Vercel project runs both parts: /api/* goes to backend, everything else goes to frontend.
1. Create an Atlas cluster and database user, allow network access from 0.0.0.0/0, copy the connection string, and add /social before the question mark.
2. Import this repository into Vercel, keep the root directory at the repository root, and set MONGODB_URI and JWT_SECRET for the deployment.