/**
 * Next.js App Router Orders Handler (GET ALL & CREATE)
 * File: /app/api/orders/route.js
 */

import connectToDatabase from '../../../lib/db.js';
import Order from '../../../models/Order.js';

function authorize(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.split(' ')[1];
  return token === 'secure_admin_session_token_key_2026';
}

// Protected: Admin list all orders
export async function GET(request) {
  try {
    if (!authorize(request)) {
      return Response.json({ error: 'Unauthorized administrative action' }, { status: 401 });
    }

    await connectToDatabase();
    const orders = await Order.find({}).sort({ createdAt: -1 });
    return Response.json(orders, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch orders: ' + error.message }, { status: 500 });
  }
}

// Public: Submit checkout order
export async function POST(request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const {
      customerName,
      whatsappNumber,
      imoNumber,
      productId,
      productTitle,
      price,
      paymentMethod,
      senderMobile,
      transactionId,
    } = body;

    if (!customerName || !whatsappNumber || !productId || !productTitle || price === undefined || !paymentMethod || !senderMobile || !transactionId) {
      return Response.json({ error: 'Missing customer booking contact, billing, or TxID context' }, { status: 400 });
    }

    // Auto-generate high-quality transaction/order ID format (e.g. ORD-<random5>)
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const orderId = `ORD-${randomSuffix}`;

    const newOrder = await Order.create({
      _id: orderId, // Custom tracking primary key
      customerName,
      whatsappNumber,
      imoNumber: imoNumber || '',
      productId,
      productTitle,
      price: parseFloat(price),
      paymentMethod,
      senderMobile,
      transactionId: transactionId.trim().toUpperCase(),
      status: 'Pending',
    });

    return Response.json({ success: true, order: newOrder }, { status: 201 });
  } catch (error) {
    // Check for duplicate TxID database failures
    if (error.code === 11000) {
      return Response.json({ error: 'This payment Transaction ID (TxID) has already been submitted' }, { status: 409 });
    }
    return Response.json({ error: 'Failed to process checkout: ' + error.message }, { status: 500 });
  }
}
