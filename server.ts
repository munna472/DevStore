/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db, hashPassword } from './src/db/local_db.js';

const app = express();
const PORT = 3000;

// Middleware for JSON parsing and CORS support
app.use(express.json());

// Simple token-based session for iframe compatibility
const SECURE_ADMIN_TOKEN = 'secure_admin_session_token_key_2026';

// Middleware to authorize admin routes
function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing session token' });
  }
  
  const token = authHeader.split(' ')[1];
  if (token !== SECURE_ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized: Invalid session token' });
  }
  
  next();
}

// Ensure database is initialized
import { readDb } from './src/db/local_db.js';
readDb();

/**
 * BACKEND API ROUTES
 */

// 1. Admin Login (strictly munnexgaming@gmail.com and munnex009)
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  
  const cleanUsername = username.trim().toLowerCase();

  // Guard rails: Check exactly the specified admin credentials
  if (cleanUsername !== 'munnexgaming@gmail.com' || password !== 'munnex009') {
    return res.status(401).json({ error: 'Invalid admin username or password' });
  }
  
  // Return secure session metadata directly, completely bypass database read dependencies for stability
  res.json({
    success: true,
    token: SECURE_ADMIN_TOKEN,
    username: 'munnexgaming@gmail.com',
    role: 'admin'
  });
});

// 1a. Settings - Retrieve system configs
app.get('/api/settings', (req, res) => {
  try {
    const settings = db.getSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve system settings' });
  }
});

// 1ab. Settings - Modify system configs
app.put('/api/settings', requireAdmin, (req, res) => {
  const { autoEmailNotificationOnDelivery } = req.body;
  if (autoEmailNotificationOnDelivery === undefined) {
    return res.status(400).json({ error: 'Missing autoEmailNotificationOnDelivery boolean configuration' });
  }
  try {
    const current = db.updateSettings({ autoEmailNotificationOnDelivery: !!autoEmailNotificationOnDelivery });
    res.json(current);
  } catch (error) {
    res.status(500).json({ error: 'Failed to write updated settings configuration' });
  }
});

// 1b. Public - Fetch all active slides
app.get('/api/slides', (req, res) => {
  try {
    const slides = db.getSlides();
    res.json(slides);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve landscape sliders' });
  }
});

// 1c. Admin - Create a dynamic slide
app.post('/api/slides', requireAdmin, (req, res) => {
  const { title, subtitle, badge, imageUrl, colorClass } = req.body;
  if (!title || !subtitle || !badge || !imageUrl) {
    return res.status(400).json({ error: 'Missing required slider parameters (title, subtitle, badge, imageUrl)' });
  }
  try {
    const freshSlide = db.createSlide({
      title,
      subtitle,
      badge,
      imageUrl,
      colorClass: colorClass || 'from-purple-600/20 via-slate-950/90 to-purple-950/50'
    });
    res.status(201).json(freshSlide);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create slider record' });
  }
});

// 1d. Admin - Update a dynamic slide
app.put('/api/slides/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { title, subtitle, badge, imageUrl, colorClass } = req.body;
  try {
    const updates: any = {};
    if (title !== undefined) updates.title = title;
    if (subtitle !== undefined) updates.subtitle = subtitle;
    if (badge !== undefined) updates.badge = badge;
    if (imageUrl !== undefined) updates.imageUrl = imageUrl;
    if (colorClass !== undefined) updates.colorClass = colorClass;
    
    const updated = db.updateSlide(id, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Slider slide not found' });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update slider setup' });
  }
});

// 1e. Admin - Delete dynamic slide
app.delete('/api/slides/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  try {
    const success = db.deleteSlide(id);
    if (!success) {
      return res.status(404).json({ error: 'Slider slide not found' });
    }
    res.json({ success: true, message: 'Slider slide deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete slider setup' });
  }
});

// 2. Public - Fetch all services/products
app.get('/api/products', (req, res) => {
  try {
    const products = db.getProducts();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve products' });
  }
});

// 3. Admin - Create new service/template
app.post('/api/products', requireAdmin, (req, res) => {
  const { title, description, category, price, liveLink, imageUrl } = req.body;
  
  if (!title || !description || !category || price === undefined || !imageUrl) {
    return res.status(400).json({ error: 'Missing required product parameters' });
  }
  
  const priceNum = parseFloat(price);
  if (isNaN(priceNum) || priceNum < 0) {
    return res.status(400).json({ error: 'Price must be a valid positive number' });
  }
  
  try {
    const newProduct = db.createProduct({
      title,
      description,
      category,
      price: priceNum,
      liveLink: liveLink || '',
      imageUrl
    });
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product listing' });
  }
});

// 4. Admin - Edit existing service/template
app.put('/api/products/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { title, description, category, price, liveLink, imageUrl } = req.body;
  
  try {
    const updates: any = {};
    if (title) updates.title = title;
    if (description) updates.description = description;
    if (category) updates.category = category;
    if (imageUrl) updates.imageUrl = imageUrl;
    if (liveLink !== undefined) updates.liveLink = liveLink;
    if (price !== undefined) {
      const priceNum = parseFloat(price);
      if (isNaN(priceNum) || priceNum < 0) {
        return res.status(400).json({ error: 'Price must be a valid positive number' });
      }
      updates.price = priceNum;
    }
    
    const updated = db.updateProduct(id, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update product listing' });
  }
});

// 5. Admin - Delete service/template
app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  
  try {
    const success = db.deleteProduct(id);
    if (!success) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ success: true, message: 'Product listing deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product listing' });
  }
});

// Helper to notify Telegram Bot
async function notifyTelegramOfNewOrder(order: any) {
  const chatId = '7834598531';
  const botToken = '8954339525:AAHxqBc-rnQblAvTZBJJrjPjO6-ew7Ogkr4';
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  
  const formattedPrice = Number(order.price || 0).toLocaleString();
  const dateStr = new Date(order.createdAt).toLocaleString('en-US', { timeZone: 'Asia/Dhaka' });

  const messageText = `⚡ *New Order Received - MUNNEX SHOP* ⚡\n\n` +
    `🆔 *Order ID:* \`${order.id}\`\n` +
    `👤 *Customer Name:* ${order.customerName}\n` +
    `📞 *WhatsApp:* [${order.whatsappNumber}](https://wa.me/${order.whatsappNumber.replace(/[^0-9]/g, '')})\n` +
    `📱 *Imo:* ${order.imoNumber || 'N/A'}\n\n` +
    `📦 *Product/Service:* *${order.productTitle}*\n` +
    `💰 *Total Price:* ৳${formattedPrice} BDT\n\n` +
    `💳 *Payment:* ${order.paymentMethod}\n` +
    `📱 *Sender Number:* \`${order.senderMobile}\`\n` +
    `🧾 *Transaction ID:* \`${order.transactionId}\`\n\n` +
    `📅 *Date (Dhaka):* ${dateStr}\n` +
    `⚙️ _Open admin panel to complete delivery!_`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: messageText,
        parse_mode: 'Markdown',
        disable_web_page_preview: true
      })
    });
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Telegram warning response code: ${response.status}. Details:`, errorText);
    } else {
      console.log(`Telegram alert successfully pushed to Chat ID ${chatId}`);
    }
  } catch (err) {
    console.error('Error dispatching message alert to Telegram channel:', err);
  }
}

// 6. Public - Submit direct checkout order
app.post('/api/orders', async (req, res) => {
  const {
    customerName,
    whatsappNumber,
    imoNumber,
    productId,
    productTitle,
    price,
    paymentMethod,
    senderMobile,
    transactionId
  } = req.body;
  
  if (!customerName || !whatsappNumber || !productId || !productTitle || price === undefined || !paymentMethod || !senderMobile || !transactionId) {
    return res.status(400).json({ error: 'Missing mandatory checkout contact, billing, or transaction info' });
  }
  
  try {
    const newOrder = db.createOrder({
      customerName,
      whatsappNumber,
      imoNumber: imoNumber || '',
      productId,
      productTitle,
      price: parseFloat(price),
      paymentMethod,
      senderMobile,
      transactionId
    });

    // Fire Telegram Alert immediately!
    notifyTelegramOfNewOrder(newOrder).catch((err) => {
      console.error('Non-blocking Telegram notification failed:', err);
    });

    res.status(201).json({ success: true, order: newOrder });
  } catch (error) {
    res.status(500).json({ error: 'Failed to register the order' });
  }
});

// 7. Public - Track order (by Order ID or WhatsApp Number)
app.get('/api/orders/track/:query', (req, res) => {
  const { query } = req.params;
  const decodedQuery = decodeURIComponent(query).trim().toUpperCase();
  
  try {
    // Check if query is an Order ID
    if (decodedQuery.startsWith('ORD-')) {
      const order = db.getOrderById(decodedQuery);
      if (order) {
        return res.json([order]);
      }
    }
    
    // Otherwise, match against WhatsApp Number (and secondary exact ID fallback)
    let matchedOrders = db.getOrdersByWhatsapp(decodedQuery);
    if (matchedOrders.length === 0) {
      // Try to find by order ID even without prefix
      const fallbackOrder = db.getOrderById(decodedQuery);
      if (fallbackOrder) {
        matchedOrders = [fallbackOrder];
      }
    }
    
    res.json(matchedOrders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search order records' });
  }
});

// 8. Admin - Get all orders
app.get('/api/orders', requireAdmin, (req, res) => {
  try {
    const orders = db.getOrders();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve orders list' });
  }
});

// 9. Admin - Update order status (Pending, Processing, Completed, Rejected)
app.put('/api/orders/:id/status', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const validStatuses = ['Pending', 'Processing', 'Completed', 'Rejected'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid order destination status' });
  }
  
  try {
    const updated = db.updateOrderStatus(id, status);
    if (!updated) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Trigger auto-email simulation if status is upgraded to 'Completed' and toggle is active
    if (status === 'Completed') {
      try {
        const settings = db.getSettings();
        if (settings.autoEmailNotificationOnDelivery) {
          console.log(`\n========================================`);
          console.log(`✉️ [AUTO EMAIL SYSTEM] DISPATCHED AUTOMATIC DELIVERY RECEIPT`);
          console.log(`Recipient: customerName='${updated.customerName}' whatsapp='${updated.whatsappNumber}'`);
          console.log(`Subject: Your MUNNEX SHOP Order ${updated.id} is now DELIVERED!`);
          console.log(`Content Slogan: Hi ${updated.customerName}, your website service or gameplay top-up ("${updated.productTitle}") has been successfully delivered and completed by MUNNEX admins.`);
          console.log(`========================================\n`);
        }
      } catch (err) {
        console.error('Error conducting auto email simulation payload:', err);
      }
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// 10. Admin - Fetch dashboard analytics
app.get('/api/analytics', requireAdmin, (req, res) => {
  try {
    const orders = db.getOrders();
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'Pending').length;
    
    // Calculate total completed revenue
    const totalRevenue = orders
      .filter(o => o.status === 'Completed')
      .reduce((sum, o) => sum + o.price, 0);
      
    res.json({
      totalOrders,
      pendingOrders,
      totalRevenue
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to calculate analytics metrics' });
  }
});


/**
 * STATIC FILE & INCOMING MIDDLEWARE HOOK FOR SPA
 */
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Web Dev Marketplace Full-Stack Server operating on http://localhost:${PORT}`);
  });
}

startServer();
