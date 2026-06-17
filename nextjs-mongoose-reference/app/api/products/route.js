/**
 * Next.js App Router Products CRUD Handler (GET ALL & CREATE)
 * File: /app/api/products/route.js
 */

import connectToDatabase from '../../../lib/db.js';
import Product from '../../../models/Product.js';

// Helper to authenticate request using Bearer tokens
function authorize(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.split(' ')[1];
  return token === 'secure_admin_session_token_key_2026';
}

// Public: Retrieve all products
export async function GET() {
  try {
    await connectToDatabase();
    const products = await Product.find({}).sort({ createdAt: -1 });
    return Response.json(products, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch templates: ' + error.message }, { status: 500 });
  }
}

// Protected: Admin add new product
export async function POST(request) {
  try {
    if (!authorize(request)) {
      return Response.json({ error: 'Unauthorized administrative action' }, { status: 401 });
    }

    await connectToDatabase();
    const { title, description, category, price, liveLink, imageUrl } = await request.json();

    if (!title || !description || !category || price === undefined || !imageUrl) {
      return Response.json({ error: 'Mandatory template attributes are missing' }, { status: 400 });
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum < 0) {
      return Response.json({ error: 'Price must be a positive number' }, { status: 400 });
    }

    const newProduct = await Product.create({
      title,
      description,
      category,
      price: priceNum,
      liveLink: liveLink || '',
      imageUrl,
    });

    return Response.json(newProduct, { status: 201 });
  } catch (error) {
    return Response.json({ error: 'Failed to create template: ' + error.message }, { status: 500 });
  }
}
