/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  liveLink?: string;
  imageUrl: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customerName: string;
  whatsappNumber: string;
  imoNumber?: string;
  productId: string;
  productTitle: string;
  price: number;
  paymentMethod: 'bKash' | 'Nagad' | 'Rocket';
  senderMobile: string;
  transactionId: string;
  status: 'Pending' | 'Processing' | 'Completed' | 'Rejected';
  createdAt: string;
}

export interface AdminUser {
  id: string;
  username: string;
  passwordHash: string;
  role: 'admin';
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
}

export interface CarouselSlide {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  imageUrl: string;
  colorClass: string;
}

