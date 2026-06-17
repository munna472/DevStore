/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, Order, DashboardStats } from '../types.js';
import { 
  ShieldAlert, Landmark, DollarSign, ListOrdered, Hourglass, CheckCircle2, 
  Trash2, Edit, PlusCircle, ExternalLink, RefreshCw, X, LogOut, Code, Image, Tag, Link, Sparkles, Mail
} from 'lucide-react';

interface AdminDashboardProps {
  token: string | null;
  onLoginSuccess: (token: string, username: string) => void;
  onLogout: () => void;
}

export default function AdminDashboard({ token, onLoginSuccess, onLogout }: AdminDashboardProps) {
  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Panel State
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'sliders'>('orders');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [slides, setSlides] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Product Form CRUD states
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState('E-Commerce');
  const [formPrice, setFormPrice] = useState('');
  const [formLiveLink, setFormLiveLink] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);

  // Slide Form CRUD states
  const [isSlideModalOpen, setIsSlideModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<any | null>(null);
  const [slideTitle, setSlideTitle] = useState('');
  const [slideSubtitle, setSlideSubtitle] = useState('');
  const [slideBadge, setSlideBadge] = useState('');
  const [slideImageUrl, setSlideImageUrl] = useState('');
  const [slideColorClass, setSlideColorClass] = useState('from-purple-600/20 via-slate-950/90 to-purple-950/50');

  // Automatic Delivery Email Notification state
  const [autoEmailEnabled, setAutoEmailEnabled] = useState(false);

  // Search/Filters in Admin
  const [ordersSearch, setOrdersSearch] = useState('');
  const [ordersStatusFilter, setOrdersStatusFilter] = useState('All');

  // Helper to parse responses safely to avoid JSON structure error on missing backend routes
  const safeJsonParse = async (res: Response, contextDescription: string) => {
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const textDetails = await res.text();
      console.error(`Received invalid JSON content for ${contextDescription}:`, textDetails);
      
      if (textDetails.trim().startsWith('<') || textDetails.includes('The page') || textDetails.includes('Cannot GET') || textDetails.includes('Cannot POST') || textDetails.includes('404')) {
        throw new Error(
          `API endpoint offline: Server returned HTML web page instead of JSON. ` +
          `Since your web app is hosted, please ensure that you started the Express backend server (using 'npm run Dev/Start' or Node server runtime) ` +
          `instead of serving static HTML pages alone.`
        );
      }
      throw new Error(`Server returned plain text instead of JSON: ${textDetails.substring(0, 160)}`);
    }

    try {
      return await res.json();
    } catch (err) {
      throw new Error(`Failed to parse response payload as valid JSON: ${err}`);
    }
  };

  // Load Data
  const fetchData = async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      // 1. Fetch Analytics
      const statsRes = await fetch('/api/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const statsData = await safeJsonParse(statsRes, 'analytics');
        setStats(statsData);
      }

      // 2. Fetch Orders
      const ordersRes = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (ordersRes.ok) {
        const ordersData = await safeJsonParse(ordersRes, 'orders');
        setOrders(ordersData);
      }

      // 3. Fetch Products
      const productsRes = await fetch('/api/products');
      if (productsRes.ok) {
        const productsData = await safeJsonParse(productsRes, 'products');
        setProducts(productsData);
      }

      // 4. Fetch Slides
      const slidesRes = await fetch('/api/slides');
      if (slidesRes.ok) {
        const slidesData = await safeJsonParse(slidesRes, 'slides');
        setSlides(slidesData);
      }

      // 5. Fetch Settings
      const settingsRes = await fetch('/api/settings');
      if (settingsRes.ok) {
        const settingsData = await safeJsonParse(settingsRes, 'settings');
        setAutoEmailEnabled(!!settingsData.autoEmailNotificationOnDelivery);
      }

    } catch (err: any) {
      console.error('Error fetching admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token]);

  // Handle Log In
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!username.trim() || !password.trim()) {
      return setLoginError('Fill both login fields.');
    }

    setIsLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() })
      });

      const data = await safeJsonParse(res, 'admin login');
      if (!res.ok) {
        throw new Error(data.error || 'Invalid credentials');
      }

      onLoginSuccess(data.token, data.username);
    } catch (err: any) {
      setLoginError(err.message || 'Database rejected verification. Check credentials.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Update Order Status
  const handleUpdateStatus = async (orderId: string, status: Order['status']) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to update order status');
      }

      // Sync views
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Open Product Modal
  const openProductModal = (product: Product | null = null) => {
    setFormError('');
    if (product) {
      setEditingProduct(product);
      setFormTitle(product.title);
      setFormDescription(product.description);
      setFormCategory(product.category);
      setFormPrice(product.price.toString());
      setFormLiveLink(product.liveLink || '');
      setFormImageUrl(product.imageUrl);
    } else {
      setEditingProduct(null);
      setFormTitle('');
      setFormDescription('');
      setFormCategory('E-Commerce');
      setFormPrice('');
      setFormLiveLink('');
      setFormImageUrl('');
    }
    setIsProductModalOpen(true);
  };

  // Submit Product Form (Create / Edit)
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formTitle.trim() || !formDescription.trim() || !formPrice.trim() || !formImageUrl.trim()) {
      return setFormError('All main fields (*marked) are required.');
    }

    const priceNum = parseFloat(formPrice);
    if (isNaN(priceNum) || priceNum < 0) {
      return setFormError('Price must be a valid positive number.');
    }

    setIsFormSubmitting(true);
    try {
      const method = editingProduct ? 'PUT' : 'POST';
      const endpoint = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: formTitle.trim(),
          description: formDescription.trim(),
          category: formCategory,
          price: priceNum,
          liveLink: formLiveLink.trim(),
          imageUrl: formImageUrl.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Database CRUD operation failed.');
      }

      setIsProductModalOpen(false);
      fetchData(); // Sync list
    } catch (err: any) {
      setFormError(err.message || 'Server CRUD error occur. Try again.');
    } finally {
      setIsFormSubmitting(false);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this website service template?')) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to delete product listing');
      }

      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Open Slide Modal
  const openSlideModal = (slide: any | null = null) => {
    setFormError('');
    if (slide) {
      setEditingSlide(slide);
      setSlideTitle(slide.title);
      setSlideSubtitle(slide.subtitle);
      setSlideBadge(slide.badge);
      setSlideImageUrl(slide.imageUrl);
      setSlideColorClass(slide.colorClass || 'from-purple-600/20 via-slate-950/90 to-purple-950/50');
    } else {
      setEditingSlide(null);
      setSlideTitle('');
      setSlideSubtitle('');
      setSlideBadge('');
      setSlideImageUrl('');
      setSlideColorClass('from-purple-600/20 via-slate-950/90 to-purple-950/50');
    }
    setIsSlideModalOpen(true);
  };

  // Submit Slide Form (Create / Edit)
  const handleSlideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!slideTitle.trim() || !slideSubtitle.trim() || !slideBadge.trim() || !slideImageUrl.trim()) {
      return setFormError('All dynamic fields (*marked) are required.');
    }

    setIsFormSubmitting(true);
    try {
      const method = editingSlide ? 'PUT' : 'POST';
      const endpoint = editingSlide ? `/api/slides/${editingSlide.id}` : '/api/slides';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: slideTitle.trim(),
          subtitle: slideSubtitle.trim(),
          badge: slideBadge.trim(),
          imageUrl: slideImageUrl.trim(),
          colorClass: slideColorClass.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Slider CRUD operation failed.');
      }

      setIsSlideModalOpen(false);
      fetchData(); // Sync slides
    } catch (err: any) {
      setFormError(err.message || 'Server slider action error occurred. Try again.');
    } finally {
      setIsFormSubmitting(false);
    }
  };

  // Delete Slide
  const handleDeleteSlide = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this promotional banner slide?')) return;

    try {
      const res = await fetch(`/api/slides/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to delete slider');
      }

      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Toggle delivery customer email notifications
  const handleToggleAutoEmail = async () => {
    const nextVal = !autoEmailEnabled;
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ autoEmailNotificationOnDelivery: nextVal })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to sync parameters on database server');
      }
      setAutoEmailEnabled(nextVal);
    } catch (err: any) {
      alert(err.message || 'Error occurred updating system toggle. Try again.');
    }
  };

  // Filtering orders
  const filteredOrders = orders.filter(o => {
    const matchesSearch = 
      o.customerName.toLowerCase().includes(ordersSearch.toLowerCase()) ||
      o.id.toLowerCase().includes(ordersSearch.toLowerCase()) ||
      o.whatsappNumber.includes(ordersSearch) ||
      o.transactionId.toLowerCase().includes(ordersSearch.toLowerCase());

    const matchesStatus = ordersStatusFilter === 'All' || o.status === ordersStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // Render Login state if not authorized
  if (!token) {
    return (
      <div className="max-w-md mx-auto py-12">
        <div className="bg-slate-950/60 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold tracking-tight text-white font-sans">Admin Portal Login</h3>
            <p className="text-xs text-slate-400 font-sans">
              Enter credentials to configure orders, client listings, and system stats.
            </p>
          </div>

          {loginError && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3 rounded-lg text-center leading-relaxed font-sans">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 font-sans block">Username or Email</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin email address"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 font-sans block">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="cursor-pointer w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-semibold py-3 rounded-xl text-sm transition-all shadow-lg shadow-indigo-500/10"
            >
              {isLoggingIn ? 'Verifying Credentials...' : 'Authenticate'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      
      {/* Admin Title Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2 font-sans tracking-tight">
            Control Deck <span className="text-xs bg-emerald-500/10 font-bold font-mono text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/10">Active Session</span>
          </h2>
          <p className="text-xs text-slate-400 font-sans">Full administrative authority for invoices, templates and systems metadata.</p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={fetchData}
            disabled={isLoading}
            className="cursor-pointer bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white p-2.5 rounded-xl transition"
            title="Sync Database Logs"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
          <button
            onClick={onLogout}
            className="cursor-pointer bg-rose-950/20 text-rose-400 hover:text-rose-300 border border-rose-500/10 hover:bg-rose-950/40 p-2 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <LogOut className="w-4 h-4" />
            End Session
          </button>
        </div>
      </div>

      {/* 2. STATS CLUSTER */}
      {stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-mono tracking-widest block">Total Income</span>
              <span className="text-2xl font-black text-emerald-400 font-mono">৳{stats.totalRevenue.toLocaleString()} BDT</span>
              <span className="text-[10px] text-slate-500 block">From verified completed transactions</span>
            </div>
            <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 p-3 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-mono tracking-widest block">All Orders</span>
              <span className="text-2xl font-black text-white font-mono">{stats.totalOrders}</span>
              <span className="text-[10px] text-slate-500 block">Unique submitted clients log</span>
            </div>
            <div className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/15 p-3 rounded-xl">
              <ListOrdered className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-mono tracking-widest block">Verified Pending</span>
              <span className="text-2xl font-black text-amber-400 font-mono">{stats.pendingOrders}</span>
              <span className="text-[10px] text-slate-500 block">Awaiting payment authentication</span>
            </div>
            <div className="bg-amber-500/10 text-amber-400 border border-amber-500/15 p-3 rounded-xl">
              <Hourglass className="w-5 h-5 animate-pulse" />
            </div>
          </div>
        </div>
      ) : (
        <div className="h-20 flex items-center justify-center bg-slate-950/20 border border-slate-850 rounded-2xl animate-pulse">
          <span className="text-xs text-slate-400 font-mono">Retrieving high-level parameters...</span>
        </div>
      )}

      {/* 3. SUB-MENU TABS */}
      <div className="flex border-b border-slate-900 gap-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab('orders')}
          className={`cursor-pointer px-5 py-2.5 font-sans font-bold text-xs tracking-wider uppercase border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'orders'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Orders CRM ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`cursor-pointer px-5 py-2.5 font-sans font-bold text-xs tracking-wider uppercase border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'products'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Services Catalog ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('sliders')}
          className={`cursor-pointer px-5 py-2.5 font-sans font-bold text-xs tracking-wider uppercase border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'sliders'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Homepage Sliders ({slides.length})
        </button>
      </div>

      {/* 4. ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-6 flex flex-col">
          
          {/* Automatic delivery customer email notifications control card */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#11121d] border-2 border-purple-900/40 p-4 rounded-[20px] shadow-lg shadow-purple-600/5">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Mail className="w-5 h-5 shrink-0" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-100 font-sans">
                  Auto Email Notification on Delivery
                </h4>
                <p className="text-[10px] leading-relaxed text-slate-400 font-sans">
                  Toggle automatic electronic mail dispatcher tickets. When enabled, transitioning any order status to 'delivered' ('Completed') automatically dispatches emails to clients.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end shrink-0">
              <span className="text-[10px] font-bold text-slate-400 font-mono tracking-wider bg-slate-900 px-2 py-1 rounded-md border border-slate-800">
                {autoEmailEnabled ? '🟢 ACTIVE DISPATCH' : '🔴 CLOSED'}
              </span>
              <button
                type="button"
                onClick={handleToggleAutoEmail}
                title="Toggle automatic email dispatch"
                className={`cursor-pointer transition-colors relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent focus:outline-none ${
                  autoEmailEnabled ? 'bg-emerald-500' : 'bg-slate-750 border-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    autoEmailEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Query Filter bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/20 border border-slate-850 p-4 rounded-xl">
            <div className="relative w-full sm:max-w-xs">
              <input
                type="text"
                placeholder="Search by ID, Name, TxID, WhatsApp..."
                value={ordersSearch}
                onChange={(e) => setOrdersSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none"
              />
              <span className="absolute left-2.5 top-2.5 text-slate-550 text-xs">🔍</span>
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto shrink-0 justify-end">
              <span className="text-xs text-slate-400 font-sans">Status:</span>
              <select
                value={ordersStatusFilter}
                onChange={(e) => setOrdersStatusFilter(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-xs text-slate-200 focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Completed">Completed (Delivered)</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* CRM Live Table */}
          <div className="overflow-x-auto border border-slate-850 rounded-2xl bg-slate-950/40">
            <table className="w-full border-collapse text-left text-xs font-sans">
              <thead className="bg-slate-950/80 border-b border-slate-900 text-slate-400 uppercase tracking-widest font-mono text-[10px]">
                <tr>
                  <th className="py-3.5 px-4 font-bold">UID</th>
                  <th className="py-3.5 px-4 font-bold">Customer Details</th>
                  <th className="py-3.5 px-4 font-bold">Ordered Template</th>
                  <th className="py-3.5 px-4 font-bold">Billing ID (TxID)</th>
                  <th className="py-3.5 px-4 font-bold">Amount</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-mono animate-pulse">
                      Synchronizing Order Parameters...
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500 font-sans">
                      No matching purchase records on log database.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-950/20 transition-all">
                      <td className="py-4 px-4 font-mono font-bold text-indigo-400">{o.id}</td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-200 block text-sm">{o.customerName}</div>
                        <div className="flex items-center space-x-2 text-[11px] text-slate-400 mt-0.5 font-mono">
                          <span>WA: {o.whatsappNumber}</span>
                          {o.imoNumber && <span>• Imo: {o.imoNumber}</span>}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-medium text-slate-200">{o.productTitle}</td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-200 block">{o.paymentMethod}</div>
                        <div className="font-mono text-[10px] text-indigo-400 bg-indigo-500/5 border border-indigo-500/10 px-1.5 py-0.5 rounded w-fit mt-0.5" title="Payment Sender Phone">
                          TxID: {o.transactionId} <span className="text-slate-500">({o.senderMobile})</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono font-bold text-slate-100">৳{o.price.toLocaleString()}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase ${
                          o.status === 'Pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/15' :
                          o.status === 'Processing' ? 'bg-blue-500/10 text-blue-400 border border-blue-505/15' :
                          o.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' :
                          'bg-rose-500/10 text-rose-400 border border-rose-550/15'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {o.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(o.id, 'Processing')}
                                className="cursor-pointer px-2.5 py-1 text-[11px] font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded transition"
                                title="Approve payment & trigger development"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(o.id, 'Rejected')}
                                className="cursor-pointer px-2.5 py-1 text-[11px] font-semibold bg-rose-950/40 hover:bg-rose-900 text-rose-400 border border-rose-500/15 rounded transition"
                              >
                                Decline
                              </button>
                            </>
                          )}
                          
                          {o.status === 'Processing' && (
                            <button
                              onClick={() => handleUpdateStatus(o.id, 'Completed')}
                              className="cursor-pointer px-2.5 py-1 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded transition"
                              title="Set status to live / ready-to-test"
                            >
                              Mark Live
                            </button>
                          )}

                          {o.status === 'Completed' && (
                            <span className="text-[10px] text-slate-500 select-none">Order Closed</span>
                          )}

                          {o.status === 'Rejected' && (
                            <button
                              onClick={() => handleUpdateStatus(o.id, 'Pending')}
                              className="cursor-pointer px-2 py-0.5 text-[10px] border border-slate-800 text-slate-400 hover:text-white rounded"
                            >
                              Reopen
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* 5. PRODUCTS TAB (CRUD catalog manager) */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/20 border border-slate-850 p-4 rounded-xl">
            <div>
              <h3 className="text-sm font-bold text-white font-sans">Corporate Service Templates</h3>
              <p className="text-xs text-slate-400 font-sans">Create, edit or delete website listings featured on public galleries.</p>
            </div>
            
            <button
              onClick={() => openProductModal(null)}
              className="cursor-pointer w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/10 transition"
            >
              <PlusCircle className="w-4 h-4" />
              Add New Service
            </button>
          </div>

          {/* Product Cards Dashboard Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {products.map((p) => (
              <div 
                key={p.id}
                className="flex bg-slate-950/40 border border-slate-850 rounded-2xl p-4 gap-4"
              >
                <div className="w-24 h-24 rounded-lg bg-slate-900 border border-slate-800 overflow-hidden shrink-0">
                  <img src={p.imageUrl} alt={p.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>

                <div className="flex-1 flex flex-col justify-between space-y-3 min-w-0">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase font-bold text-indigo-400 tracking-wider font-mono bg-indigo-500/5 border border-indigo-500/10 px-1.5 rounded">
                        {p.category}
                      </span>
                      <span className="text-xs font-mono font-extrabold text-white">৳{p.price.toLocaleString()} BDT</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-100 truncate font-sans">{p.title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed font-sans">{p.description}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-900 pt-2 text-xs">
                    {p.liveLink ? (
                      <a href={p.liveLink} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white flex items-center gap-1 font-mono text-[10px]">
                        <ExternalLink className="w-3 h-3" />
                        Preview Link
                      </a>
                    ) : (
                      <span className="text-slate-650 text-[10px]">No Demo Url</span>
                    )}

                    <div className="flex space-x-1.5">
                      <button
                        onClick={() => openProductModal(p)}
                        className="cursor-pointer p-1.5 text-slate-400 hover:text-indigo-400 bg-slate-900 border border-slate-800 hover:border-indigo-500/20 rounded-lg transition"
                        title="Edit parameters"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="cursor-pointer p-1.5 text-slate-400 hover:text-rose-400 bg-slate-905 border border-slate-800 hover:border-rose-500/20 rounded-lg transition"
                        title="Delete template"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

      {/* 5.5 HOMEPAGE SLIDERS TAB */}
      {activeTab === 'sliders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/20 border border-slate-850 p-4 rounded-xl">
            <div>
              <h3 className="text-sm font-bold text-white font-sans flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Dynamic Advertising Banner Sliders
              </h3>
              <p className="text-xs text-slate-400 font-sans">Configure high-resolution sliding promotions displayed at the very top of the homepage hero section.</p>
            </div>
            
            <button
              onClick={() => openSlideModal(null)}
              className="cursor-pointer w-full sm:w-auto bg-purple-600 hover:bg-purple-500 text-white font-semibold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/10 transition"
            >
              <PlusCircle className="w-4 h-4" />
              Add New Promo Slider
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {slides.length === 0 ? (
              <div className="col-span-2 py-10 text-center bg-slate-950/25 border border-dashed border-slate-800 rounded-3xl text-sm text-slate-500">
                No active sliders found. Add one above to populate your homepage!
              </div>
            ) : (
              slides.map((s) => (
                <div 
                  key={s.id}
                  className="flex flex-col bg-slate-950/40 border border-slate-850 rounded-2xl overflow-hidden"
                >
                  {/* Visual Preview */}
                  <div className="h-36 relative bg-slate-900 border-b border-slate-900 flex items-end p-4">
                    <img 
                      src={s.imageUrl} 
                      alt={s.title} 
                      referrerPolicy="no-referrer" 
                      className="absolute inset-0 w-full h-full object-cover opacity-40" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent"></div>
                    <div className="relative space-y-1 z-10">
                      <span className="text-[9px] uppercase font-bold text-purple-400 tracking-wider font-mono bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">
                        {s.badge}
                      </span>
                      <h4 className="text-sm font-extrabold text-white truncate font-sans">{s.title}</h4>
                      <p className="text-xs text-slate-400 line-clamp-1 truncate leading-relaxed font-sans">{s.subtitle}</p>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/60 flex items-center justify-between text-xs border-t border-slate-900">
                    <span className="font-mono text-[10px] text-slate-500 italic block truncate max-w-[200px]">
                      Color gradient: {s.colorClass || 'Default purple'}
                    </span>
                    <div className="flex space-x-1.5">
                      <button
                        onClick={() => openSlideModal(s)}
                        className="cursor-pointer p-1.5 text-slate-400 hover:text-purple-400 bg-slate-900 border border-slate-800 hover:border-purple-500/20 rounded-lg transition"
                        title="Edit slider"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteSlide(s.id)}
                        className="cursor-pointer p-1.5 text-slate-400 hover:text-rose-400 bg-slate-905 border border-slate-800 hover:border-rose-500/20 rounded-lg transition"
                        title="Delete slider"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 6. CRUD CREATE/EDIT MODAL PANEL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-2xl">
            
            <div className="flex items-center justify-between border-b border-slate-850 px-6 py-4">
              <h3 className="text-sm font-bold text-white font-sans">
                {editingProduct ? 'Edit Service Specification' : 'Advertise New Web Solution'}
              </h3>
              <button onClick={() => setIsProductModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mx-6 mt-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2 text-center rounded text-xs leading-relaxed font-sans">
                {formError}
              </div>
            )}

            <form onSubmit={handleProductSubmit} className="p-6 space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 font-sans flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5" /> Title*
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Free Fire Diamond Top-up hub"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 font-sans flex items-center gap-1.5">
                  Description*
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Full scope specifications, hosting and framework details..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 font-sans flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" /> Category*
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Gaming/Top-Up">Gaming/Top-Up</option>
                    <option value="E-Commerce">E-Commerce</option>
                    <option value="News/Blog">News/Blog</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 font-sans flex items-center gap-1.5">
                    Price (BDT)*
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 3500"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 font-sans flex items-center gap-1.5">
                  <Link className="w-3.5 h-3.5" /> Live Demo Link (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://your-preview-demo.example.com"
                  value={formLiveLink}
                  onChange={(e) => setFormLiveLink(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 font-sans flex items-center gap-1.5">
                  <Image className="w-3.5 h-3.5" /> Screen Preview URL*
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/photo-..."
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="cursor-pointer px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isFormSubmitting}
                  className="cursor-pointer bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white px-5 py-2 rounded-lg text-xs font-bold"
                >
                  {isFormSubmitting ? 'Recording Ticket...' : 'Save Service'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* 7. SLIDER CRUD CREATE/EDIT MODAL PANEL */}
      {isSlideModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-2xl">
            
            <div className="flex items-center justify-between border-b border-slate-850 px-6 py-4">
              <h3 className="text-sm font-bold text-white font-sans flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-400" />
                {editingSlide ? 'Edit Promo Slider Specifications' : 'Configure New Hero Banner Slider'}
              </h3>
              <button onClick={() => setIsSlideModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mx-6 mt-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2 text-center rounded text-xs leading-relaxed font-sans">
                {formError}
              </div>
            )}

            <form onSubmit={handleSlideSubmit} className="p-6 space-y-4">
              
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-400 font-sans">
                    Badge Label*
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lv.7 MAX"
                    value={slideBadge}
                    onChange={(e) => setSlideBadge(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650"
                  />
                </div>

                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-400 font-sans">
                    Slider Title*
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FF GUILD GLORY PRO"
                    value={slideTitle}
                    onChange={(e) => setSlideTitle(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 font-sans">
                  Description Slogan*
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Max Level 7 Guild Boosting Software Loaded with Auto-Routing Scripts..."
                  value={slideSubtitle}
                  onChange={(e) => setSlideSubtitle(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 font-sans flex items-center gap-1.5">
                  <Image className="w-3.5 h-3.5" /> Slide Image URL*
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/photo-..."
                  value={slideImageUrl}
                  onChange={(e) => setSlideImageUrl(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 font-sans flex items-center gap-1.5">
                  Overlay Gradient Class (Tailwind CSS)
                </label>
                <input
                  type="text"
                  placeholder="from-orange-600/20 via-slate-950/90 to-purple-950/50"
                  value={slideColorClass}
                  onChange={(e) => setSlideColorClass(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650 font-mono"
                />
                <span className="text-[10px] text-slate-500 font-sans block leading-snug">
                  This controls the background glowing lighting color gradient overlay.
                </span>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setIsSlideModalOpen(false)}
                  className="cursor-pointer px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isFormSubmitting}
                  className="cursor-pointer bg-purple-600 hover:bg-purple-500 disabled:bg-purple-850 text-white px-5 py-2 rounded-lg text-xs font-bold"
                >
                  {isFormSubmitting ? 'Recording Ticket...' : 'Save Banner Slide'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
