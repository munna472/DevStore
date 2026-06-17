/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product } from '../types.js';
import { 
  ShoppingCart, 
  Apple, 
  Smartphone, 
  Box, 
  Tag, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Flame,
  Award,
  Download,
  Target,
  Eye,
  Sparkles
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

  // Smart feature list mapping to emulate the exact tags from the reference image
  const getProductFeatures = (p: Product) => {
    const titleLower = p.title.toLowerCase();
    const descLower = p.description.toLowerCase();
    
    // Check if the description explicitly mentions tags or has comma separated attributes at the end
    if (descLower.includes('tags:') || descLower.includes('features:')) {
      const match = p.description.match(/(?:tags|features):\s*(.+)/i);
      if (match && match[1]) {
        return match[1].split(',').map(t => t.trim().toLowerCase());
      }
    }

    // Keyword detection
    let tags: string[] = [];
    if (titleLower.includes('fluorite') || descLower.includes('fluorite')) {
      tags = ['No jailbrack', 'easy install', 'auto aim', 'esp', 'streamer mode'];
    } else if (titleLower.includes('certificate') || descLower.includes('certificate')) {
      tags = ['gbox', 'esige', 'ksige', 'no revoke', 'instant'];
    } else if (titleLower.includes('pubg') || titleLower.includes('free fire') || titleLower.includes('ff') || titleLower.includes('panel')) {
      tags = ['anti-ban', 'easy play', 'high damage', 'no root', 'esp lines'];
    } else if (p.category.toLowerCase().includes('ios') || titleLower.includes('ios') || titleLower.includes('iphone')) {
      tags = ['No jailbreak', 'easy setup', 'secure', 'updated', 'smooth'];
    } else {
      // Default fallback
      tags = ['verified', 'instant delivery', '24/7 support'];
    }
    
    return tags;
  };

  // Helper to map specific Lucide icons to tag names to match the user's reference image
  const getTagIcon = (tag: string) => {
    const lower = tag.toLowerCase();
    if (lower.includes('jailbreak') || lower.includes('jailbrack')) {
      return <Tag className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    }
    if (lower.includes('install') || lower.includes('setup') || lower.includes('easy')) {
      return <Download className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    }
    if (lower.includes('aim') || lower.includes('target') || lower.includes('bot')) {
      return <Target className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    }
    if (lower.includes('esp')) {
      return <Eye className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    }
    if (lower.includes('streamer') || lower.includes('mode')) {
      return <Tag className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    }
    return <Tag className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
  };

  // Helper to choose right tech platform icon matching screenshot
  const getPlatformIcon = (p: Product) => {
    const input = (p.title + ' ' + p.description).toLowerCase();
    if (input.includes('ios') || input.includes('iphone') || input.includes('apple')) {
      return <Apple className="w-5 h-5 text-purple-400" />;
    }
    if (input.includes('android') || input.includes('mobile') || input.includes('root') || input.includes('drip')) {
      return <Smartphone className="w-5 h-5 text-purple-400" />;
    }
    return <Box className="w-5 h-5 text-purple-400" />;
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
      <section className="relative overflow-hidden rounded-[24px] border-2 border-purple-950/40 bg-[#0e0f17] shadow-xl h-[300px] sm:h-[400px]">
        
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
                  ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/20'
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
                <div className="flex items-center justify-center gap-4 py-2">
                  <div className="h-px bg-gradient-to-r from-transparent via-[#26214a]/60 to-purple-500/40 flex-1"></div>
                  <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-wider px-6 py-2 bg-[#11131e]/60 rounded-xl border border-purple-950/45 flex items-center gap-2 relative">
                    <Flame className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>{categoryName.toUpperCase()} PANEL</span>
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.8)]"></span>
                  </h3>
                  <div className="h-px bg-gradient-to-l from-transparent via-[#26214a]/60 to-purple-500/40 flex-1"></div>
                </div>

                {/* Grid for this category's products */}
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-6 lg:gap-8">
                  {productsByCategory[categoryName].map((p) => {
                    const features = getProductFeatures(p);
                    const platIcon = getPlatformIcon(p);
                    return (
                      <div 
                        key={p.id}
                        className="group flex flex-col h-full bg-[#11131e] border border-[#26214a]/80 hover:border-purple-500/50 rounded-[18px] sm:rounded-[28px] overflow-hidden shadow-lg hover:shadow-[0_0_24px_rgba(168,85,247,0.15)] transition-all duration-300 relative"
                        id={`product-card-${p.id}`}
                      >
                        
                        {/* Top title and platform/verify bar */}
                        <div className="px-3 pt-3 pb-2 sm:px-5 sm:pt-5 sm:pb-3 flex items-center gap-2 sm:gap-3">
                          {/* Platform logo square */}
                          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-[12px] sm:rounded-[18px] bg-[#0d0e15] border border-purple-950/40 flex items-center justify-center shrink-0 shadow-inner group-hover:border-purple-500/30 transition-colors [&_svg]:w-4 [&_svg]:h-4 sm:[&_svg]:w-5 sm:[&_svg]:h-5">
                            {platIcon}
                          </div>
                          
                          {/* Title and verified state column */}
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs sm:text-sm font-black text-white uppercase tracking-wide truncate group-hover:text-purple-300 transition-colors">
                              {p.title}
                            </h4>
                            
                            {/* Verified check */}
                            <div className="flex items-center gap-1 mt-0.5 text-emerald-450">
                              <CheckCircle2 className="w-3 h-3 sm:w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="text-[9px] sm:text-[11px] font-bold tracking-wide">Verified</span>
                            </div>
                          </div>
                        </div>

                        {/* Image Preview - Inset screenshot matching reference layout */}
                        <div className="px-3 pb-1 sm:px-5 sm:pb-1">
                          <div className="relative aspect-video rounded-xl sm:rounded-2xl overflow-hidden bg-[#0c0d13] border border-purple-950/20 group-hover:border-purple-500/20 transition-colors">
                            <img
                              src={p.imageUrl}
                              alt={p.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.02] transition-transform duration-500"
                            />
                            {/* Small category tag */}
                            <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 bg-[#0d0e14]/90 backdrop-blur-md text-purple-400 text-[8px] sm:text-[9px] font-black px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded border border-purple-950/30 uppercase tracking-widest font-mono">
                              {p.category}
                            </div>
                          </div>
                        </div>

                        {/* Description content */}
                        <div className="flex flex-col flex-1 px-3 pt-2 pb-3 sm:px-5 sm:pt-3 sm:pb-4">
                          <div className="flex-1 space-y-2 sm:space-y-3">
                            <p className="text-[10px] sm:text-xs text-slate-400 font-medium leading-normal sm:leading-relaxed line-clamp-2 sm:line-clamp-3">
                              {p.description}
                            </p>

                            {/* Tags pill list matching reference screen tags */}
                            <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-1 sm:pt-1.5">
                              {features.map((feat) => (
                                <span 
                                  key={feat}
                                  className="bg-[#131525] hover:bg-[#181a30] border border-purple-950/50 text-purple-300 text-[8px] sm:text-[10px] font-bold px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg flex items-center gap-1 sm:gap-1.5 transition-colors group-hover:border-purple-950/80 [&_svg]:w-2.5 [&_svg]:h-2.5 sm:[&_svg]:w-3.5 sm:[&_svg]:h-3.5"
                                >
                                  {getTagIcon(feat)}
                                  <span className="lowercase">{feat}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Pricing and Action row matching reference layout */}
                        <div className="border-t border-[#26214a]/30 bg-[#0c0d15]/50 px-3 py-2.5 sm:px-5 sm:py-4 space-y-2 sm:space-y-3.5 rounded-b-[18px] sm:rounded-b-[28px]">
                          
                          {/* Cost Badge */}
                          <div className="flex items-center gap-1.5 select-none">
                            <span className="text-emerald-400 text-[11px] sm:text-base font-extrabold flex items-center flex-wrap gap-1 sm:gap-1.5 font-sans">
                              <Tag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0 fill-emerald-400/10" />
                              From ৳{p.price.toLocaleString()} BDT 
                              <span className="text-slate-500 text-[9px] sm:text-[11px] font-mono font-medium block sm:inline ml-0.5 sm:ml-1">
                                (~ ${(p.price / 120).toFixed(0)})
                              </span>
                            </span>
                          </div>

                          {/* Action Buttons inside the card */}
                          <div className="flex gap-1.5 sm:gap-2.5">
                            {p.liveLink ? (
                              <a
                                href={p.liveLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="cursor-pointer bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white font-extrabold text-[10px] sm:text-xs px-2 sm:px-4 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl transition flex items-center justify-center gap-1 sm:gap-1.5 shadow-md shadow-rose-950/30 flex-1 [&_svg]:w-3 [&_svg]:h-3 sm:[&_svg]:w-3.5 sm:[&_svg]:h-3.5"
                              >
                                <Play className="text-white fill-white" />
                                Demo
                              </a>
                            ) : null}

                            <button
                              onClick={() => onOrderClick(p)}
                              className="cursor-pointer bg-purple-600 hover:bg-purple-500 active:scale-[0.98] text-white font-extrabold text-[10px] sm:text-xs px-2 sm:px-4 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl transition flex items-center justify-center gap-1 sm:gap-1.5 shadow-md shadow-purple-950/40 flex-1 [&_svg]:w-3 [&_svg]:h-3 sm:[&_svg]:w-3.5 sm:[&_svg]:h-3.5"
                            >
                              <ShoppingCart />
                              Buy
                            </button>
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

