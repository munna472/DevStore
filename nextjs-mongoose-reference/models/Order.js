/**
 * Order Schema for Next.js - Mongoose Model (JavaScript)
 * File: /models/Order.js
 */

import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    whatsappNumber: {
      type: String,
      required: [true, 'Active WhatsApp number is required for follow-up'],
      trim: true,
    },
    imoNumber: {
      type: String,
      trim: true,
      default: '',
    },
    productId: {
      type: String,
      required: [true, 'Ordered product lookup identification is required'],
    },
    productTitle: {
      type: String,
      required: [true, 'Ordered product title snapshot is required'],
    },
    price: {
      type: Number,
      required: [true, 'Required order price amount is missing'],
    },
    paymentMethod: {
      type: String,
      required: [true, 'Manual payment gateway provider is required'],
      enum: ['bKash', 'Nagad', 'Rocket'],
    },
    senderMobile: {
      type: String,
      required: [true, 'Sender mobile account phone number is required'],
      trim: true,
    },
    transactionId: {
      type: String,
      required: [true, 'Manual payment check transaction TxID is required'],
      unique: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Processing', 'Completed', 'Rejected'],
      default: 'Pending',
    }
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
