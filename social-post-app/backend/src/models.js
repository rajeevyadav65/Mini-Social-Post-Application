// The app uses exactly two collections: users and posts.
import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
);

const commentSchema = new Schema(
  { username: { type: String, required: true }, text: { type: String, required: true, maxlength: 500 } },
  { timestamps: true },
);

const postSchema = new Schema(
  {
    username: { type: String, required: true },
    text: { type: String, default: '', maxlength: 2000 },
    // Stored as a data URL: Render's disk is wiped on restart, and this keeps to two collections.
    // shortcut: images live inside posts, move to object storage (e.g. Cloudinary) if the feed grows.
    image: { type: String, default: '' },
    likes: { type: [String], default: [] }, // usernames
    comments: { type: [commentSchema], default: [] }, // shortcut: all returned with the feed, paginate if threads get long
  },
  { timestamps: true },
);

export const User = model('User', userSchema);
export const Post = model('Post', postSchema);
