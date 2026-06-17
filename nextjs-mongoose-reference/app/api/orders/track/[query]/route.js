/**
 * Next.js App Router Order Tracking (GET)
 * File: /app/api/orders/track/[query]/route.js
 */

import connectToDatabase from '../../../../../lib/db.js';
import Order from '../../../../../models/Order.js';

// Public: Search orders by either Order ID (_id) or WhatsApp Phone Number
export async function GET(request, { params }) {
  try {
    const { query } = params;
    const decoded = decodeURIComponent(query).trim().toUpperCase();

    await connectToDatabase();

    let matchedOrders = [];

    // If query looks like an Order ID (starts with ORD-), match by primary key
    if (decoded.startsWith('ORD-')) {
      const order = await Order.findById(decoded);
      if (order) {
        matchedOrders.push(order);
      }
    } else {
      // Otherwise search by whatsapp number
      matchedOrders = await Order.find({ whatsappNumber: decoded }).sort({ createdAt: -1 });
      
      // Fallback: If still empty, check if query matches an ID even without prefix
      if (matchedOrders.length === 0) {
        const fallbackOrder = await Order.findById(decoded);
        if (fallbackOrder) {
          matchedOrders.push(fallbackOrder);
        }
      }
    }

    return Response.json(matchedOrders, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to search order records: ' + error.message }, { status: 500 });
  }
}
