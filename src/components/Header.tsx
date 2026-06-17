/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Terminal, Search, ShieldAlert, ShoppingBag, Radio, User, LogOut } from 'lucide-react';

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
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800 backdrop-blur-md bg-slate-950/80 px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => setView('home')} 
          className="flex items-center space-x-2 cursor-pointer group w-full md:w-auto justify-between md:justify-start"
        >
          <div className="flex items-center space-x-2">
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

          {/* Quick Support Badge for Mobile */}
          <div className="md:hidden flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-full text-[10px] text-emerald-400 font-mono">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-300"></span>
            </span>
            <span>Online Pay</span>
          </div>
        </div>

        {/* Navigation & Auth Controls */}
        <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 w-full md:w-auto">
          <nav className="flex items-center space-x-2">
            <button
              onClick={() => setView('home')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                currentView === 'home'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              Templates
            </button>
            
            <button
              onClick={() => setView('track')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                currentView === 'track'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Track Order
            </button>
          </nav>

          <span className="w-px h-5 bg-slate-800 hidden sm:inline-block"></span>

          {/* User Sign-In/State badge widget */}
          <div className="flex items-center space-x-2">
            {activeUser ? (
              <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 max-w-[180px] sm:max-w-xs truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-2 animate-pulse shrink-0"></span>
                <span className="font-semibold text-slate-100 truncate mr-2" title={activeUser.name}>
                  {activeUser.name}
                </span>
                <button
                  onClick={onUserLogout}
                  title="Sign out of workspace"
                  className="cursor-pointer text-slate-450 hover:text-rose-400 p-0.5 rounded transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onUserLoginClick}
                className="cursor-pointer border border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-600 hover:text-white text-indigo-400 text-xs sm:text-sm px-3 py-1.5 rounded-lg font-bold transition-all duration-200"
              >
                Sign In
              </button>
            )}
          </div>

          <span className="w-px h-5 bg-slate-800"></span>

          {/* Admin Space login check badge */}
          {isAdminLoggedIn ? (
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setView('admin')}
                className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 border ${
                  currentView === 'admin'
                    ? 'bg-slate-800 border-indigo-500 text-indigo-400'
                    : 'border-slate-800 bg-slate-900 text-emerald-400 hover:text-emerald-300'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={onLogout}
                className="cursor-pointer px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-slate-900/50 border border-transparent hover:border-rose-500/20 transition-all duration-200"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => setView('admin')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                currentView === 'admin'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'bg-slate-900/40 text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-900 hover:border-slate-800'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
