/**
 * Next.js App Router Dashboard Analytics (GET)
 * File: /app/api/analytics/route.js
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

// Protected: Admin Fetch Overview Statistics
export async function GET(request) {
  try {
    if (!authorize(request)) {
      return Response.json({ error: 'Unauthorized administrative action' }, { status: 401 });
    }

    await connectToDatabase();

    // 1. Total Orders count
    const totalOrders = await Order.countDocuments({});

    // 2. Pending Orders count
    const pendingOrders = await Order.countDocuments({ status: 'Pending' });

    // 3. Total Closed Revenue (completed payments aggregated)
    const revenueResult = await Order.aggregate([
      { $match: { status: 'Completed' } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    return Response.json({
      totalOrders,
      pendingOrders,
      totalRevenue,
    }, { status: 200 });

  } catch (error) {
    return Response.json({ error: 'Failed to aggregate analytics: ' + error.message }, { status: 500 });
  }
}
