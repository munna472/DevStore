/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldAlert, User, LogOut, Settings, Award } from 'lucide-react';

interface HeaderProps {
  currentView: 'home' | 'track' | 'admin';
  setView: (view: 'home' | 'track' | 'admin') => void;
  isAdminLoggedIn: boolean;
  onLogout: () => void;
  activeUser: { name: string; email: string; provider: string } | null;
  onUserLogout: () => void;
  onUserLoginClick: () => void;
}

export default function Header({ 
  currentView, 
  setView, 
  isAdminLoggedIn, 
  onLogout,
  activeUser,
  onUserLogout,
  onUserLoginClick
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-purple-950/35 bg-[#0e0f17]/95 backdrop-blur-md px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-3 items-center justify-between">
        
        {/* Brand Logo - Styled precisely like MUNNEX SHOP screenshot */}
        <div 
          onClick={() => setView('home')} 
          className="flex items-center space-x-3 cursor-pointer group"
        >
          {/* Circular mascot avatar from screenshot */}
          <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-purple-500/50 group-hover:border-purple-400 transition-all shadow-[0_0_15px_rgba(168,85,247,0.25)] flex items-center justify-center bg-purple-950">
            <span className="text-sm font-black text-purple-300">MNS</span>
          </div>

          <div>
            <h1 className="text-base sm:text-lg font-black uppercase text-white tracking-widest flex items-center gap-1.5 font-sans">
              MUNNEX SHOP
              <span className="text-[9px] bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/20 font-mono tracking-normal shrink-0">
                PRO PORTAL
              </span>
            </h1>
            <p className="text-[9px] text-purple-400/80 uppercase font-bold tracking-wider font-mono">
              Premium Web Services & Assets Engine
            </p>
          </div>
        </div>

        {/* Global Nav Menu & Action Buttons */}
        <div className="flex items-center justify-center sm:justify-end gap-3.5 w-full sm:w-auto">
          
          <nav className="flex items-center space-x-1.5">
            <button
              onClick={() => setView('home')}
              className={`cursor-pointer px-4.5 py-2 rounded-xl text-xs font-bold transition-all ${
                currentView === 'home'
                  ? 'bg-[#a855f7] text-white shadow-md shadow-purple-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Templates
            </button>
            
            <button
              onClick={() => setView('track')}
              className={`cursor-pointer px-4.5 py-2 rounded-xl text-xs font-bold transition-all ${
                currentView === 'track'
                  ? 'bg-[#a855f7] text-white shadow-md shadow-purple-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Track Order
            </button>

            <button
              onClick={() => setView('admin')}
              className={`cursor-pointer px-4.5 py-2 rounded-xl text-xs font-bold transition-all ${
                currentView === 'admin'
                  ? 'bg-[#a855f7] text-white shadow-md shadow-purple-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Admin Panel
            </button>
          </nav>

          <span className="w-px h-5 bg-purple-950/40 hidden sm:inline-block"></span>

          {/* Quick Action Group (Exactly matches picture layout) */}
          <div className="flex items-center gap-2">
            
            {/* User Profile / Login trigger button */}
            {activeUser ? (
              <div className="flex items-center gap-2">
                <div className="bg-slate-900/80 border border-purple-950/40 rounded-xl px-3 py-2 flex items-center gap-2 select-none">
                  <User className="w-3.5 h-3.5 text-purple-450" />
                  <span className="text-xs font-bold text-slate-200 truncate max-w-[90px]">
                    {activeUser.name.split(' ')[0] || 'Member'}
                  </span>
                </div>
                <button
                  onClick={onUserLogout}
                  className="cursor-pointer bg-rose-600 hover:bg-rose-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-[0.98] shadow-md shadow-rose-900/20"
                  title="Sign Out of Premium Session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onUserLoginClick}
                className="cursor-pointer bg-[#a855f7] hover:bg-purple-600 text-white p-2.5 sm:px-4.5 sm:py-2 rounded-xl text-xs font-black transition-all shadow-[0_0_15px_rgba(168,85,247,0.3)] flex items-center gap-1.5"
                title="Profile Account login"
              >
                <User className="w-4 h-4 text-white" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* Custom Settings Gear Button */}
            <button
              onClick={() => {
                setView('admin');
              }}
              className="cursor-pointer p-2.5 bg-[#0d0e15] border border-purple-950/40 hover:border-purple-500/40 text-slate-450 hover:text-white rounded-xl transition"
              title="Branding Configurations Console"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Admin toggle lock */}
            {isAdminLoggedIn && (
              <button
                onClick={onLogout}
                className="cursor-pointer p-2.5 bg-rose-950/20 border border-rose-900/30 hover:border-rose-500 text-rose-400 rounded-xl transition-all"
                title="Exit Admin Terminal"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}

          </div>

        </div>

      </div>
    </header>
  );
}
