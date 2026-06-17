/**
 * Product Schema for Next.js - Mongoose Model (JavaScript)
 * File: /models/Product.js
 */

import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a template title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a detailed description'],
    },
    category: {
      type: String,
      required: [true, 'Please specify a category'],
      enum: ['Gaming/Top-Up', 'E-Commerce', 'News/Blog', 'Custom Portal', 'All'],
      default: 'E-Commerce',
    },
    price: {
      type: Number,
      required: [true, 'Please specify the service pricing'],
      min: [0, 'Price must be a positive number'],
    },
    liveLink: {
      type: String,
      trim: true,
      default: '',
    },
    imageUrl: {
      type: String,
      required: [true, 'Please provide template preview screenshot URL'],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
