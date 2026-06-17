/**
 * User Schema for Next.js - Mongoose Model (JavaScript)
 * File: /models/User.js
 */

import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Please provide a username'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Please provide a hashed password'],
    },
    role: {
      type: String,
      enum: ['admin', 'user'],
      default: 'admin',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent mongoose model compilation errors during Next.js Hot Module Replacement
export default mongoose.models.User || mongoose.model('User', UserSchema);
