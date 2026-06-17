/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product } from '../types.js';
import { ExternalLink, ShoppingCart, Sparkles, Code2, Monitor, Database, ArrowRight } from 'lucide-react';

interface ProductGridProps {
  products: Product[];
  onOrderClick: (product: Product) => void;
  isLoading: boolean;
}

const CATEGORIES = ['All', 'Gaming/Top-Up', 'E-Commerce', 'News/Blog'];

export default function ProductGrid({ products, onOrderClick, isLoading }: ProductGridProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  return (
    <div className="space-y-12">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden py-16 px-4 text-center rounded-3xl border border-slate-800 bg-slate-950/60 shadow-2xl">
        {/* Abstract Background Accents */}
        <div className="absolute top-0 left-1/4 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 translate-y-1/2 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-400/20 text-indigo-400 px-3 py-1 rounded-full text-xs font-semibold font-mono">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Ready-to-Deploy Premium Web Solutions</span>
          </div>

          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight font-sans">
            Launch Your Website <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-500 bg-clip-text text-transparent">
              In Less Than 24 Hours
            </span>
          </h2>

          <p className="text-lg text-slate-400 max-w-2xl mx-auto font-sans">
            Get professional top-up portals, e-commerce stores, and blog architectures tailored with advanced payment channels. Order directly, execute manual payments, and let us deploy.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => {
                const gallery = document.getElementById('template-gallery');
                gallery?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="cursor-pointer w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-8 py-3 rounded-xl shadow-lg shadow-indigo-500/20 transition-all duration-300 flex items-center justify-center gap-2 group text-base"
            >
              Explore Templates
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="https://wa.me/8801972400144?text=Hi!%20I%20want%20to%20discuss%20a%20custom%20website%20requirement."
              target="_blank"
              rel="semibold referrer"
              className="w-full sm:w-auto border border-slate-800 bg-slate-900/60 hover:bg-slate-900 text-slate-200 hover:text-white font-medium px-8 py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 text-base"
            >
              Custom Requirements
            </a>
          </div>
        </div>

        {/* Feature Highlights bento block */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl mx-auto mt-16 pt-12 border-t border-slate-900 text-left">
          <div className="flex items-start space-x-3">
            <div className="bg-indigo-500/10 p-2.5 rounded-lg border border-indigo-500/20 text-indigo-400 mt-1">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white font-sans">Premium Codebases</h4>
              <p className="text-xs text-slate-400 mt-1 font-sans">Lightweight Next.js or React setups built for maximum speed and indexing.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-purple-500/10 p-2.5 rounded-lg border border-purple-500/20 text-purple-400 mt-1">
              <Monitor className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white font-sans">100% Responsive UI</h4>
              <p className="text-xs text-slate-400 mt-1 font-sans">Beautiful on smartphones, native tablets, and large desktop screens alike.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20 text-emerald-400 mt-1">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white font-sans">Local Payment Settings</h4>
              <p className="text-xs text-slate-400 mt-1 font-sans">Built-in checkout flows mapping directly to local standard gateways.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY TAB Showcase */}
      <div id="template-gallery" className="space-y-8 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-900 pb-5">
          <div>
            <h3 className="text-2xl font-bold text-white font-sans">Ready-Made Templates</h3>
            <p className="text-sm text-slate-400 font-sans">Select a base template to fit your corporate or business goals.</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 outline-none ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                    : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 3. PRODUCT GRID */}
        {isLoading ? (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-sm text-slate-400 font-mono">Synchronizing Template Catalog...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/20">
            <p className="text-sm text-slate-400 font-sans">No templates loaded for this category yet.</p>
            <p className="text-xs text-slate-500 mt-1 font-sans">Check back later or order a custom build from our dev representatives.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((p) => (
              <div 
                key={p.id}
                className="group flex flex-col h-full bg-slate-950/40 border border-slate-800 hover:border-indigo-500/30 rounded-2xl overflow-hidden shadow-lg hover:shadow-indigo-500/5 transition-all duration-300"
              >
                {/* Image Screenshot Frame */}
                <div className="relative aspect-video overflow-hidden bg-slate-900">
                  <img
                    src={p.imageUrl}
                    alt={p.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md text-indigo-400 text-[10px] font-bold py-1 px-2.5 rounded-md border border-slate-800 uppercase tracking-widest font-mono">
                    {p.category}
                  </div>
                </div>

                {/* Listing Content */}
                <div className="flex flex-col flex-1 p-6 space-y-4">
                  <div className="flex-1 space-y-2">
                    <h4 className="text-lg font-bold text-slate-100 group-hover:text-white transition-colors tracking-tight font-sans">
                      {p.title}
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 font-sans">
                      {p.description}
                    </p>
                  </div>

                  {/* Pricing and CTAs footer */}
                  <div className="border-t border-slate-900 pt-4 space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-slate-400 font-sans">Price Estimation:</span>
                      <div className="text-right">
                        <span className="text-2xl font-black text-indigo-400 font-mono">
                          ৳{p.price.toLocaleString()} BDT
                        </span>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                          Approx. ${(p.price / 120).toFixed(0)} USD
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      {p.liveLink ? (
                        <a
                          href={p.liveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cursor-pointer border border-slate-800 bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-white py-2.5 px-3 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Live Preview
                        </a>
                      ) : (
                        <div className="border border-dashed border-slate-800 text-slate-600 py-2.5 rounded-xl text-xs font-semibold text-center select-none">
                          No Demo Link
                        </div>
                      )}

                      <button
                        onClick={() => onOrderClick(p)}
                        className="cursor-pointer bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 px-3 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all duration-200 flex items-center justify-center gap-1.5"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        Order Website
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
