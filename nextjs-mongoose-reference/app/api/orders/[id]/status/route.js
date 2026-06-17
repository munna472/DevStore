/**
 * Next.js App Router Single Order Status Updater (PUT)
 * File: /app/api/orders/[id]/status/route.js
 */

import connectToDatabase from '../../../../../lib/db.js';
import Order from '../../../../../models/Order.js';

function authorize(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.split(' ')[1];
  return token === 'secure_admin_session_token_key_2026';
}

// Protected: Admin Update Order Status
export async function PUT(request, { params }) {
  try {
    if (!authorize(request)) {
      return Response.json({ error: 'Unauthorized administrative action' }, { status: 401 });
    }

    const { id } = params;
    const { status } = await request.json();

    const allowedStatuses = ['Pending', 'Processing', 'Completed', 'Rejected'];
    if (!status || !allowedStatuses.includes(status)) {
      return Response.json({ error: 'Invalid destination status specified' }, { status: 400 });
    }

    await connectToDatabase();
    
    // Find matching order and mutate status
    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      return Response.json({ error: 'Order not found' }, { status: 404 });
    }

    return Response.json(updatedOrder, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to update order status: ' + error.message }, { status: 500 });
  }
}
