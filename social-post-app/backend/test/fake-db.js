// In-memory stand-in for the few Mongoose calls the app makes, so tests need no database.
import { User, Post } from '../src/models.js';

export function useFakeDb() {
  const users = [];
  const posts = [];

  User.create = async (data) => {
    if (users.some((u) => u.email === data.email || u.username === data.username)) {
      throw Object.assign(new Error('duplicate'), { code: 11000 });
    }
    users.push(data);
    return data;
  };
  User.findOne = async ({ email }) => users.find((u) => u.email === email) ?? null;

  const save = (doc) => {
    const error = doc.validateSync(); // run the real schema rules
    if (error) throw error;
    return doc;
  };
  Post.create = async (data) => {
    const doc = save(new Post({ ...data, createdAt: new Date() }));
    posts.unshift(doc);
    return doc;
  };
  Post.find = (filter) => {
    let rows = posts.filter((p) => !filter._id || String(p._id) < filter._id.$lt);
    const query = {
      sort: () => query,
      limit: (n) => ((rows = rows.slice(0, n)), query),
      lean: async () => rows.map((p) => p.toObject()),
    };
    return query;
  };
  Post.findOneAndUpdate = async ({ _id, likes }, update) => {
    const doc = posts.find((p) => String(p._id) === _id && p.likes.includes(likes));
    if (!doc) return null;
    doc.likes.pull(update.$pull.likes);
    return doc;
  };
  Post.findByIdAndUpdate = async (id, update) => {
    const doc = posts.find((p) => String(p._id) === id);
    if (!doc) return null;
    if (update.$addToSet) doc.likes.addToSet(update.$addToSet.likes);
    if (update.$push) doc.comments.push({ ...update.$push.comments, createdAt: new Date() });
    return save(doc);
  };
}
