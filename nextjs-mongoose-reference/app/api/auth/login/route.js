/**
 * Next.js App Router Admin Login Handler (JavaScript)
 * File: /app/api/auth/login/route.js
 */

import connectToDatabase from '../../../../lib/db.js';
import User from '../../../../models/User.js';
import crypto from 'crypto';

// Helper to hash incoming cleartext passwords
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export async function POST(request) {
  try {
    await connectToDatabase();
    const { username, password } = await request.json();

    if (!username || !password) {
      return Response.json({ error: 'Username and password are required' }, { status: 400 });
    }

    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) {
      return Response.json({ error: 'Invalid admin credentials' }, { status: 401 });
    }

    const matched = user.passwordHash === hashPassword(password);
    if (!matched) {
      return Response.json({ error: 'Invalid admin credentials' }, { status: 401 });
    }

    // Standard session key (In production, replace with secure JWT or signed cookies)
    const token = 'secure_admin_session_token_key_2026';

    return Response.json({
      success: true,
      token,
      username: user.username,
      role: user.role
    }, { status: 200 });

  } catch (error) {
    return Response.json({ error: 'Internal Server Error: ' + error.message }, { status: 500 });
  }
}
