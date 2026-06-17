/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Terminal, Search, ShieldAlert, ShoppingBag, Radio } from 'lucide-react';

interface HeaderProps {
  currentView: 'home' | 'track' | 'admin';
  setView: (view: 'home' | 'track' | 'admin') => void;
  isAdminLoggedIn: boolean;
  onLogout: () => void;
}

export default function Header({ currentView, setView, isAdminLoggedIn, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800 backdrop-blur-md bg-slate-950/80 px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => setView('home')} 
          className="flex items-center space-x-2 cursor-pointer group"
        >
          <div className="bg-slate-900 border border-indigo-500/30 p-2 rounded-xl group-hover:border-indigo-500/80 transition-all duration-300">
            <Terminal className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5 font-sans">
              DevStore <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20 font-mono">Market</span>
            </h1>
            <p className="text-[10px] text-slate-400 hidden sm:block font-mono">Web Development Portfolio & Services</p>
          </div>
        </div>

        {/* Navigation Controls */}
        <nav className="flex items-center space-x-2">
          <button
            onClick={() => setView('home')}
            className={`cursor-pointer px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              currentView === 'home'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            Templates
          </button>
          
          <button
            onClick={() => setView('track')}
            className={`cursor-pointer px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
              currentView === 'track'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Track Order
          </button>

          <span className="w-px h-5 bg-slate-800 mx-1"></span>

          {isAdminLoggedIn ? (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setView('admin')}
                className={`cursor-pointer px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
                  currentView === 'admin'
                    ? 'bg-slate-800 border-indigo-500 text-indigo-400'
                    : 'border-slate-800 bg-slate-900 text-emerald-400 hover:text-emerald-300'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={onLogout}
                className="cursor-pointer px-3 py-1.5 rounded-lg text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-slate-900/50 border border-transparent hover:border-rose-500/20 transition-all duration-200"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => setView('admin')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                currentView === 'admin'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'bg-slate-900/40 text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-900 hover:border-slate-800'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400" />
              Admin
            </button>
          )}
        </nav>

      </div>
    </header>
  );
}
