/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product } from '../types.js';
import { 
  ExternalLink, 
  ShoppingCart, 
  Sparkles, 
  Apple, 
  Smartphone, 
  Box, 
  Tag, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Star,
  Settings,
  Flame,
  Award
} from 'lucide-react';

interface ProductGridProps {
  products: Product[];
  onOrderClick: (product: Product) => void;
  isLoading: boolean;
  slides?: any[];
}

// Interactive Carousel Mock data matching Images 5
const CAROUSEL_SLIDES = [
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

export default function ProductGrid({ products, onOrderClick, isLoading, slides }: ProductGridProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Compute active slides dynamically
  const activeSlides = slides && slides.length > 0 ? slides : CAROUSEL_SLIDES;

  // Automatic transition for Carousel
  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % activeSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeSlides]);

  const handlePrevSlide = () => {
    setActiveSlideIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const handleNextSlide = () => {
    setActiveSlideIndex((prev) => (prev + 1) % activeSlides.length);
  };

  // Extract unique categories dynamically
  const categoriesList = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  // Helper to parse features from category or name
  const getProductFeatures = (p: Product) => {
    if (p.category.toLowerCase().includes('game') || p.category.toLowerCase().includes('top-up')) {
      return ['no jailbreak', 'easy install', 'auto aim', 'esp lines', 'streamer mode'];
    }
    if (p.category.toLowerCase().includes('commerce')) {
      return ['bKash/Nagad', 'bento dashboard', 'instant routing', 'SEO optimized', 'secure SSL'];
    }
    return ['news agency', 'editorial build', 'mobile friendly', 'dark default', 'lazy layout'];
  };

  // Helper to choose right tech platform icon matching screenshot
  const getPlatformIcon = (p: Product) => {
    const input = (p.title + ' ' + p.description).toLowerCase();
    if (input.includes('ios') || input.includes('iphone') || input.includes('apple')) {
      return <Apple className="w-4 h-4 text-slate-150" />;
    }
    if (input.includes('android') || input.includes('mobile') || input.includes('root') || input.includes('drip')) {
      return <Smartphone className="w-4 h-4 text-slate-150" />;
    }
    return <Box className="w-4 h-4 text-purple-400" />;
  };

  // Filter products by clicked tab
  const displayedProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  // Group displayed products by category for beautiful Section Dividers
  const productsByCategory: { [key: string]: Product[] } = {};
  displayedProducts.forEach(p => {
    if (!productsByCategory[p.category]) {
      productsByCategory[p.category] = [];
    }
    productsByCategory[p.category].push(p);
  });

  return (
    <div className="space-y-12">
      
      {/* 1. INTERACTIVE HERO CAROUSEL */}
      <section className="relative overflow-hidden rounded-[24px] border-2 border-purple-950/40 bg-[#0e0f17] shadow-2xl h-[300px] sm:h-[400px]">
        
        {/* Carousel slides container */}
        {activeSlides.map((slide, index) => {
          const isActive = index === activeSlideIndex;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 w-full h-full duration-700 ease-in-out transition-all ${
                isActive ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'
              }`}
            >
              {/* Background cover image */}
              <img
                src={slide.imageUrl}
                alt={slide.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-50"
              />
              {/* Gradient mask */}
              <div className={`absolute inset-0 bg-gradient-to-r ${slide.colorClass || 'from-purple-600/20 via-slate-950/90 to-purple-950/50'}`}></div>

              {/* Slide text and buttons */}
              <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 space-y-3 max-w-3xl">
                <div className="flex items-center gap-2">
                  <span className="bg-[#a855f7] text-white text-[10px] font-black tracking-widest uppercase px-2.5 py-1 rounded-md border border-purple-400/30">
                    {slide.badge}
                  </span>
                  <span className="text-purple-400 font-mono text-[11px] font-bold tracking-wider flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 animate-pulse" /> Trending Now
                  </span>
                </div>
                <h2 className="text-xl sm:text-4.5xl font-black text-white tracking-tight uppercase leading-none">
                  {slide.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-xl line-clamp-2">
                  {slide.subtitle}
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      const gallery = document.getElementById('rubbix-main-gallery');
                      gallery?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="cursor-pointer bg-purple-600 hover:bg-purple-500 font-bold text-xs sm:text-sm text-white px-5 py-2.5 rounded-xl flex items-center gap-2 transition"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Buy Securely
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Carousel buttons */}
        <button
          onClick={handlePrevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-purple-900/80 text-white p-2.5 rounded-full border border-purple-950/40 hover:border-purple-500/50 transition z-10 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={handleNextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-purple-900/80 text-white p-2.5 rounded-full border border-purple-950/40 hover:border-purple-500/50 transition z-10 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Sliders navigation dots indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
          {activeSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveSlideIndex(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                i === activeSlideIndex ? 'bg-purple-500 w-6' : 'bg-slate-750'
              }`}
            ></button>
          ))}
        </div>
      </section>

      {/* 2. OUR PRODUCTS MAIN BLOCK */}
      <div id="rubbix-main-gallery" className="space-y-10 scroll-mt-24">
        
        {/* Core title panel with a gorgeous purple glowing line */}
        <div className="text-center space-y-2 py-4">
          <div className="flex items-center justify-center gap-1 text-xs text-purple-400 font-mono tracking-widest uppercase font-bold">
            <Award className="w-4 h-4" />
            Verified Portfolio Store
          </div>
          <h2 className="text-3xl sm:text-4.5xl font-black text-white hover:text-purple-300 transition-all font-sans uppercase tracking-tight flex items-center justify-center gap-2">
            Our <span className="bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">Products</span>
          </h2>
          <div className="w-32 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto rounded-full shadow-[0_0_12px_rgba(168,85,247,0.8)]"></div>
          
          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto font-medium">
            Browse reliable setups, premium files, and fast-deployed website panels.
          </p>
        </div>

        {/* Category Tabs Switcher */}
        <div className="flex items-center justify-center flex-wrap gap-2 pt-2 border-b border-purple-950/20 pb-6">
          {categoriesList.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold tracking-wide transition-all outline-none border ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-600/20'
                  : 'bg-[#0d0e15] text-slate-400 hover:text-slate-200 border-purple-950/30'
              }`}
            >
              {cat === 'All' ? 'All Items' : cat.toUpperCase()}
            </button>
          ))}
        </div>

        {/* 3. PRODUCT CATEGORIZED SECTIONS LISTING */}
        {isLoading ? (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-sm text-slate-400 font-mono">Synchronizing Portfolio...</p>
          </div>
        ) : Object.keys(productsByCategory).length === 0 ? (
          <div className="py-24 text-center border border-dashed border-purple-900/30 rounded-2xl bg-purple-950/5">
            <p className="text-sm text-slate-400">No items available under this category folder.</p>
            <p className="text-xs text-slate-500 mt-1">Please try choosing another category tab above.</p>
          </div>
        ) : (
          <div className="space-y-16">
            {Object.keys(productsByCategory).map((categoryName) => (
              <div key={categoryName} className="space-y-8">
                
                {/* Category Header exactly matching RubbixShop screenshot */}
                <div className="flex items-center gap-4">
                  <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-wider whitespace-nowrap bg-purple-500/10 border-l-4 border-purple-500 rounded-r-lg px-4.5 py-2 flex items-center gap-2">
                    <Flame className="w-4 h-4 text-purple-400 shrink-0" />
                    {categoryName.toUpperCase()} PANEL
                  </h3>
                  <div className="h-0.5 bg-gradient-to-r from-purple-900/30 via-slate-800/10 to-transparent flex-1"></div>
                </div>

                {/* Grid for this category's products */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {productsByCategory[categoryName].map((p) => {
                    const features = getProductFeatures(p);
                    const platIcon = getPlatformIcon(p);
                    return (
                      <div 
                        key={p.id}
                        className="group flex flex-col h-full bg-[#11121d] border-2 border-purple-950/35 hover:border-purple-500/40 rounded-3xl overflow-hidden shadow-lg hover:shadow-purple-700/10 transition-all duration-300"
                      >
                        
                        {/* Top title and platform/verify bar */}
                        <div className="px-5 py-4.5 bg-[#0e0f17]/80 border-b border-purple-950/20 flex items-center justify-between">
                          <div className="flex items-center gap-2.5 max-w-[70%]">
                            <span className="p-1.5 rounded-xl bg-purple-500/10 border border-purple-400/20 text-purple-400 shrink-0">
                              {platIcon}
                            </span>
                            <h4 className="text-xs sm:text-sm font-black text-slate-100 uppercase tracking-wide truncate group-hover:text-purple-300 transition-colors">
                              {p.title}
                            </h4>
                          </div>

                          {/* Green check verify badge */}
                          <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full text-[10px] text-emerald-400 font-bold shrink-0">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>Verified</span>
                          </div>
                        </div>

                        {/* Image Preview screenshot */}
                        <div className="relative aspect-video overflow-hidden bg-[#0c0d13]">
                          <img
                            src={p.imageUrl}
                            alt={p.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-3 left-3 bg-[#0d0e14]/90 backdrop-blur-md text-purple-400 text-[9px] font-black px-2.5 py-1 rounded-md border border-purple-950/30 uppercase tracking-widest font-mono">
                            {p.category}
                          </div>
                        </div>

                        {/* Description content */}
                        <div className="flex flex-col flex-1 p-5 space-y-4">
                          <div className="flex-1 space-y-3">
                            <p className="text-xs text-slate-400 font-semibold leading-relaxed line-clamp-3">
                              {p.description}
                            </p>

                            {/* Tags pill list matching Image 3 and 4 */}
                            <div className="flex flex-wrap gap-1.5 pt-1.5">
                              {features.map((feat) => (
                                <span 
                                  key={feat}
                                  className="bg-purple-950/40 text-purple-300 hover:bg-purple-900/20 border border-purple-900/20 text-[9px] font-bold px-2 py-1 rounded-lg tracking-wide uppercase transition-colors"
                                >
                                  🏷️ {feat}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Pricing and Action row matching Image 3, 4, 5 */}
                          <div className="border-t border-purple-950/20 pt-4.5 space-y-4">
                            
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Estimated Cost:</span>
                              <div className="text-right">
                                <span className="text-base sm:text-lg font-black text-emerald-400 flex items-center justify-end gap-1 font-mono">
                                  <Tag className="w-4 h-4 text-emerald-400" />
                                  From ৳{p.price.toLocaleString()} BDT
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  Approx. ${(p.price / 120).toFixed(0)} USD
                                </span>
                              </div>
                            </div>

                            {/* Action capsule buttons */}
                            <div className="flex gap-2.5">
                              {p.liveLink ? (
                                <a
                                  href={p.liveLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="cursor-pointer bg-red-500 hover:bg-red-600 font-bold text-white text-xs px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1"
                                >
                                  <Play className="w-3 h-3 text-white fill-white" />
                                  Demo
                                </a>
                              ) : null}

                              <button
                                onClick={() => onOrderClick(p)}
                                className="cursor-pointer flex-1 bg-purple-600 hover:bg-purple-500 font-bold text-white text-xs px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-md shadow-purple-950/40 active:scale-[0.98]"
                              >
                                <ShoppingCart className="w-3.5 h-3.5" />
                                Buy
                              </button>
                            </div>

                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}
