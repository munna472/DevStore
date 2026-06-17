/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Product, Order, AdminUser, CarouselSlide } from '../types.js';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Helper to hash password using SHA-256
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Initial sliders
const initialSlides: CarouselSlide[] = [
  {
    id: 'slide-1',
    title: 'FF GUILD GLORY PRO',
    subtitle: 'Max Level 7 Guild Boosting Software Loaded with Auto-Routing Scripts',
    badge: 'Lv.7 MAX',
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    colorClass: 'from-orange-600/20 via-slate-950/90 to-purple-950/50'
  },
  {
    id: 'slide-2',
    title: 'FLUORITE IOS EXCLUSIVE BYPASS',
    subtitle: 'Professional Premium Bypass Certificates for All iOS Mobile Architectures',
    badge: 'IOS CERTIFIED',
    imageUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80',
    colorClass: 'from-indigo-600/20 via-slate-950/90 to-purple-950/50'
  },
  {
    id: 'slide-3',
    title: 'CARROM POOL VIP LOADER',
    subtitle: 'Autoplay Predictor Linedraw with Real-time Angle Adjusters',
    badge: 'VERIFIED BOT',
    imageUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
    colorClass: 'from-emerald-600/20 via-slate-950/90 to-purple-950/50'
  }
];

// Initial seed data
const initialProducts: Product[] = [
  {
    id: 'prod-1',
    title: 'Elite Diamonds Top-Up Web Portal',
    description: 'A fully responsive and highly secure gaming currency top-up website integrated with local payment gates (bKash, Nagad). Includes a sleek customer panel, game category filtering, and instant order routing.',
    category: 'Gaming/Top-Up',
    price: 3500,
    liveLink: 'https://demo-topup.example.com',
    imageUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString()
  },
  {
    id: 'prod-2',
    title: 'Apex Multi-Vendor E-Commerce Engine',
    description: 'High-performance online retail marketplace with multi-vendor support, dynamic shopping cart, discount voucher systems, advanced product filtration, and bKash/Nagad checkout gateways.',
    category: 'E-Commerce',
    price: 6500,
    liveLink: 'https://demo-shop.example.com',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString()
  },
  {
    id: 'prod-3',
    title: 'Nova Editorial Tech News & Blog System',
    description: 'Stunning premium news agency blog. Features dynamic content loading, SEO optimization out-of-the-box, lazy-loading thumbnails, nested commenting channels, and dark theme defaults.',
    category: 'News/Blog',
    price: 1800,
    liveLink: 'https://demo-blog.example.com',
    imageUrl: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString()
  },
  {
    id: 'prod-4',
    title: 'UC & Royal Pass Instant Top-Up App',
    description: 'Fully automated top-up workflow specialized for popular action shooter mobile titles. High-converting checkout with immediate receipt generation and live processing indicator screens.',
    category: 'Gaming/Top-Up',
    price: 4000,
    liveLink: 'https://demo-uc.example.com',
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString()
  }
];

const initialAdminPasswordHash = hashPassword('munnex009'); // munnex009 admin password

export interface DbSchema {
  products: Product[];
  orders: Order[];
  users: AdminUser[];
  slides?: CarouselSlide[];
  settings?: {
    autoEmailNotificationOnDelivery: boolean;
  };
}

function ensureDbExists() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const updatedAdminHash = hashPassword('munnex009');

  if (!fs.existsSync(DB_FILE)) {
    const defaultDb: DbSchema = {
      products: initialProducts,
      orders: [],
      users: [
        {
          id: 'admin-1',
          username: 'munnexgaming@gmail.com',
          passwordHash: updatedAdminHash,
          role: 'admin'
        }
      ],
      slides: initialSlides,
      settings: {
        autoEmailNotificationOnDelivery: false
      }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2), 'utf-8');
  } else {
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      const data = JSON.parse(content) as DbSchema;
      let dataChanged = false;
      
      // Upgrade existing db format
      if (!data.slides) {
        data.slides = initialSlides;
        dataChanged = true;
      }

      if (!data.settings) {
        data.settings = {
          autoEmailNotificationOnDelivery: false
        };
        dataChanged = true;
      }
      
      // Ensure munnexgaming@gmail.com user exists & has correct password hash
      const munnexUser = data.users.find(u => u.username === 'munnexgaming@gmail.com');
      if (!munnexUser) {
        // Clear all other users and have only munnexgaming@gmail.com as the admin
        data.users = [{
          id: 'admin-munnex',
          username: 'munnexgaming@gmail.com',
          passwordHash: updatedAdminHash,
          role: 'admin'
        }];
        dataChanged = true;
      } else {
        // Ensure munnex is the only active user to restrict any other admin logins
        data.users = [{
          id: munnexUser.id,
          username: 'munnexgaming@gmail.com',
          passwordHash: updatedAdminHash,
          role: 'admin'
        }];
        dataChanged = true;
      }

      if (dataChanged) {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
      }
    } catch (e) {
      console.error('Error upgrading backend state:', e);
    }
  }
}

export function readDb(): DbSchema {
  ensureDbExists();
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content) as DbSchema;
  } catch (err) {
    console.error('Error reading database file, resetting to empty schema:', err);
    return { products: [], orders: [], users: [] };
  }
}

export function writeDb(data: DbSchema): void {
  ensureDbExists();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Database Helpers

export const db = {
  // Products
  getProducts: (): Product[] => {
    return readDb().products;
  },

  getProductById: (id: string): Product | undefined => {
    return readDb().products.find(p => p.id === id);
  },

  createProduct: (product: Omit<Product, 'id' | 'createdAt'>): Product => {
    const data = readDb();
    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    data.products.push(newProduct);
    writeDb(data);
    return newProduct;
  },

  updateProduct: (id: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>): Product | null => {
    const data = readDb();
    const index = data.products.findIndex(p => p.id === id);
    if (index === -1) return null;

    const updatedProduct = {
      ...data.products[index],
      ...updates
    };
    data.products[index] = updatedProduct;
    writeDb(data);
    return updatedProduct;
  },

  deleteProduct: (id: string): boolean => {
    const data = readDb();
    const originalLength = data.products.length;
    data.products = data.products.filter(p => p.id !== id);
    writeDb(data);
    return data.products.length < originalLength;
  },

  // Orders
  getOrders: (): Order[] => {
    return readDb().orders;
  },

  getOrderById: (id: string): Order | undefined => {
    return readDb().orders.find(o => o.id.toUpperCase() === id.toUpperCase());
  },

  getOrdersByWhatsapp: (whatsapp: string): Order[] => {
    return readDb().orders.filter(o => o.whatsappNumber === whatsapp);
  },

  createOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status'>): Order => {
    const data = readDb();
    const randomSuffix = Math.floor(10000 + Math.random() * 90000); // 5 digits
    const newOrder: Order = {
      ...order,
      id: `ORD-${randomSuffix}`,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    data.orders.unshift(newOrder); // Add to the top of list
    writeDb(data);
    return newOrder;
  },

  updateOrderStatus: (id: string, status: Order['status']): Order | null => {
    const data = readDb();
    const index = data.orders.findIndex(o => o.id === id);
    if (index === -1) return null;

    data.orders[index].status = status;
    writeDb(data);
    return data.orders[index];
  },

  // Users / Session Auth
  getUsers: (): AdminUser[] => {
    return readDb().users;
  },

  getUserByUsername: (username: string): AdminUser | undefined => {
    return readDb().users.find(u => u.username === username);
  },

  // Carousel Slides Management
  getSlides: (): CarouselSlide[] => {
    const data = readDb();
    return data.slides || [];
  },

  createSlide: (slide: Omit<CarouselSlide, 'id'>): CarouselSlide => {
    const data = readDb();
    if (!data.slides) data.slides = [];
    const newSlide: CarouselSlide = {
      ...slide,
      id: `slide-${Date.now()}`
    };
    data.slides.push(newSlide);
    writeDb(data);
    return newSlide;
  },

  updateSlide: (id: string, updates: Partial<Omit<CarouselSlide, 'id'>>): CarouselSlide | null => {
    const data = readDb();
    if (!data.slides) data.slides = [];
    const index = data.slides.findIndex(s => s.id === id);
    if (index === -1) return null;

    data.slides[index] = {
      ...data.slides[index],
      ...updates
    };
    writeDb(data);
    return data.slides[index];
  },

  deleteSlide: (id: string): boolean => {
    const data = readDb();
    if (!data.slides) return false;
    const originalLength = data.slides.length;
    data.slides = data.slides.filter(s => s.id !== id);
    writeDb(data);
    return data.slides.length < originalLength;
  },

  // Configuration Settings
  getSettings: (): { autoEmailNotificationOnDelivery: boolean } => {
    const data = readDb();
    if (!data.settings) {
      data.settings = { autoEmailNotificationOnDelivery: false };
      writeDb(data);
    }
    return data.settings;
  },

  updateSettings: (updates: { autoEmailNotificationOnDelivery: boolean }): { autoEmailNotificationOnDelivery: boolean } => {
    const data = readDb();
    data.settings = {
      autoEmailNotificationOnDelivery: updates.autoEmailNotificationOnDelivery
    };
    writeDb(data);
    return data.settings;
  }
};
