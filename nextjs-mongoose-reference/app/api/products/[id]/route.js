/**
 * Next.js App Router Single Product handler (PUT & DELETE)
 * File: /app/api/products/[id]/route.js
 */

import connectToDatabase from '../../../../lib/db.js';
import Product from '../../../../models/Product.js';

function authorize(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.split(' ')[1];
  return token === 'secure_admin_session_token_key_2026';
}

// Protected: Admin Edit template listing
export async function PUT(request, { params }) {
  try {
    if (!authorize(request)) {
      return Response.json({ error: 'Unauthorized administrative action' }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();

    await connectToDatabase();
    
    // Parse price if specified
    if (body.price !== undefined) {
      body.price = parseFloat(body.price);
      if (isNaN(body.price) || body.price < 0) {
        return Response.json({ error: 'Price must be a valid positive number' }, { status: 400 });
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedProduct) {
      return Response.json({ error: 'Product template not found' }, { status: 404 });
    }

    return Response.json(updatedProduct, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to update template: ' + error.message }, { status: 500 });
  }
}

// Protected: Admin Delete template listing
export async function DELETE(request, { params }) {
  try {
    if (!authorize(request)) {
      return Response.json({ error: 'Unauthorized administrative action' }, { status: 401 });
    }

    const { id } = params;

    await connectToDatabase();
    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return Response.json({ error: 'Product template not found' }, { status: 404 });
    }

    return Response.json({ success: true, message: 'Template deleted successfully' }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to delete template: ' + error.message }, { status: 500 });
  }
}
