/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header.jsx';
import ProductGrid from './components/ProductGrid.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import OrderTracker from './components/OrderTracker.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import { Product, Order } from './types.js';
import { MessageCircle } from 'lucide-react';

export default function App() {
  // Navigation State
  const [currentView, setView] = useState<'home' | 'track' | 'admin'>('home');

  // Products Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  // Active Checkout state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Client User Auth States
  const [activeUser, setActiveUser] = useState<{ name: string; email: string; provider: string } | null>(() => {
    try {
      const saved = localStorage.getItem('activeUserSession');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingProductToBuy, setPendingProductToBuy] = useState<Product | null>(null);

  // Admin Session State (immune to page refreshes)
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return localStorage.getItem('adminSessionToken');
  });

  // Fetch Products
  const fetchProducts = async () => {
    setIsLoadingProducts(true);
    try {
      const response = await fetch('/api/products');
      if (!response.ok) {
        throw new Error('Database connection failed');
      }
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching ready-made products portfolio:', error);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Admin Access Sessions Actions
  const handleAdminLogin = (token: string, username: string) => {
    localStorage.setItem('adminSessionToken', token);
    localStorage.setItem('adminUsername', username);
    setAdminToken(token);
    setView('admin');
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('adminSessionToken');
    localStorage.removeItem('adminUsername');
    setAdminToken(null);
    setView('home');
  };

  const handleOrderSubmitted = (order: Order) => {
    // Optionally refresh catalog or take custom post-actions
    fetchProducts();
  };

  // User Authentication Actions
  const handleUserLogout = () => {
    localStorage.removeItem('activeUserSession');
    setActiveUser(null);
  };

  const handleUserAuthSuccess = (userSession: { name: string; email: string; provider: string }) => {
    localStorage.setItem('activeUserSession', JSON.stringify(userSession));
    setActiveUser(userSession);
    setIsAuthModalOpen(false);

    // If buyer requested a template prior to logging in, engage checkout instantly
    if (pendingProductToBuy) {
      setSelectedProduct(pendingProductToBuy);
      setPendingProductToBuy(null);
    }
  };

  const handleOrderInitiated = (prod: Product) => {
    if (activeUser) {
      setSelectedProduct(prod);
    } else {
      setPendingProductToBuy(prod);
      setIsAuthModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Dynamic Header */}
      <Header 
        currentView={currentView} 
        setView={setView} 
        isAdminLoggedIn={!!adminToken}
        onLogout={handleAdminLogout}
        activeUser={activeUser}
        onUserLogout={handleUserLogout}
        onUserLoginClick={() => {
          setPendingProductToBuy(null);
          setIsAuthModalOpen(true);
        }}
      />

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-12">
        {currentView === 'home' && (
          <ProductGrid 
            products={products}
            onOrderClick={handleOrderInitiated}
            isLoading={isLoadingProducts}
          />
        )}

        {currentView === 'track' && (
          <OrderTracker />
        )}

        {currentView === 'admin' && (
          <AdminDashboard 
            token={adminToken}
            onLoginSuccess={handleAdminLogin}
            onLogout={handleAdminLogout}
          />
        )}
      </main>

      {/* Manual Pay Checkout Entry Modal overlay */}
      {selectedProduct && (
        <CheckoutModal 
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onOrderSuccess={handleOrderSubmitted}
        />
      )}

      {/* User Login/Signup/Google Authentication Gate Overlay */}
      {isAuthModalOpen && (
        <AuthModal 
          onClose={() => {
            setIsAuthModalOpen(false);
            setPendingProductToBuy(null);
          }}
          onAuthSuccess={handleUserAuthSuccess}
        />
      )}

      {/* Global Client footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 px-4 mt-20 text-center text-xs text-slate-500 font-sans">
        <div className="max-w-xl mx-auto space-y-3">
          <p className="font-mono">
            Secure Digital Escrow Ledger. Manual Verification by DevStore Staff.
          </p>
          <div className="flex justify-center space-x-4 text-slate-600">
            <span>Powered by Next.js & React</span>
            <span>•</span>
            <span>Local Pay: bKash, Nagad</span>
            <span>•</span>
            <span>SLAs: 24h Setup Guaranteed</span>
          </div>
          <p className="text-[10px] text-slate-700">
            © {new Date().getFullYear()} DevStore Services. All rights reserved. Registered manual ledger records are encrypted under cryptographic SHA-256 indexes.
          </p>
        </div>
      </footer>

      {/* Floating WhatsApp Contact Button widget */}
      <a
        href="https://wa.me/8801972400144?text=Hi!%20I%20visited%20your%20DevStore%20and%20want%20to%20know%20more%20about%20your%20websites!"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-3 rounded-full flex items-center gap-2.5 shadow-xl shadow-emerald-950/50 hover:shadow-emerald-500/30 transition-all duration-300 hover:-translate-y-1 group font-sans text-xs sm:text-sm font-semibold border border-emerald-500/30 font-sans"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-300"></span>
        </span>
        <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out whitespace-nowrap">
          WhatsApp Live Help
        </span>
        <span className="inline group-hover:hidden">WhatsApp Support</span>
      </a>

    </div>
  );
}
