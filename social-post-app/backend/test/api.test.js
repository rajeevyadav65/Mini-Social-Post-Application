import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/create-app.js';
import { useFakeDb } from './fake-db.js';

process.env.JWT_SECRET = 'test-secret';
useFakeDb();

test('signup, login, post, paginate, like, comment', async (t) => {
  const server = createApp().listen(0);
  t.after(() => server.close());
  const base = `http://localhost:${server.address().port}/api`;

  const call = async (path, body, token) => {
    const res = await fetch(base + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, data: await res.json() };
  };

  const user = { username: 'asha', email: 'asha@example.com', password: 'secret123' };
  assert.equal((await call('/auth/signup', user)).status, 201);
  assert.equal((await call('/auth/signup', user)).status, 409);
  assert.equal((await call('/auth/login', { email: user.email, password: 'wrong' })).status, 401);
  assert.equal((await call('/auth/login', { email: { $ne: null }, password: 'x' })).status, 401);
  const { token } = (await call('/auth/login', user)).data;

  assert.equal((await call('/posts', { text: 'hi' })).status, 401);
  assert.equal((await call('/posts', { text: '  ' }, token)).status, 400);
  assert.equal((await call('/posts', { image: 'javascript:alert(1)' }, token)).status, 400);
  assert.equal((await call('/posts', { image: 'data:image/png;base64,iVBORw0KGgo=' }, token)).status, 201);
  const { data: post } = await call('/posts', { text: 'second' }, token);

  const page1 = (await call('/posts?limit=1')).data;
  assert.equal(page1.posts[0].text, 'second');
  const page2 = (await call(`/posts?limit=1&before=${page1.nextCursor}`)).data;
  assert.equal(page2.posts[0].text, '');
  assert.equal(page2.nextCursor, null);

  assert.deepEqual((await call(`/posts/${post._id}/like`, {}, token)).data.likes, ['asha']);
  assert.deepEqual((await call(`/posts/${post._id}/like`, {}, token)).data.likes, []);
  assert.equal((await call('/posts/bad-id/like', {}, token)).status, 404);

  const comment = await call(`/posts/${post._id}/comments`, { text: 'nice' }, token);
  assert.equal(comment.data.comments[0].username, 'asha');
  assert.equal((await call(`/posts/${post._id}/comments`, { text: '' }, token)).status, 400);
});
