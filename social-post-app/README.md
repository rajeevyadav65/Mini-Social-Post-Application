# Mini Social Post App

Sign up, post text and/or an image, browse a public feed, like and comment. UI inspired by the TaskPlanet social page.

Stack: React (Vite) + Material UI, Node.js + Express, MongoDB (two collections: users, posts).

Live demo: add the Vercel link. API: add the Render service URL.

## Run locally
Backend: copy .env.example to .env, set MongoDB Atlas URI and JWT secret, then run npm install and npm run dev.
Frontend: copy .env.example to .env, then run npm install and npm run dev. Set VITE_API_URL to the backend URL without /api.
The backend npm test script uses an in-memory stand-in.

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
1. MongoDB Atlas: create a cluster and database user. Add the Render service outbound IP ranges to Atlas Network Access. Put the Atlas connection string in Render as MONGODB_URI.
2. Render: create a Web Service from this repository. Root directory: social-post-app/backend. Build command: npm install. Start command: npm start. Set MONGODB_URI and a long random JWT_SECRET.
3. Vercel: import this repository as a separate project. Root directory: social-post-app/frontend. Framework: Vite. Set VITE_API_URL to the Render service URL without /api.
4. Set CLIENT_URL in Render to the Vercel site URL with no trailing slash, then redeploy the Render service.