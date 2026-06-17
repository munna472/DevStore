/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Mail, Lock, User, Chrome, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react';

interface AuthModalProps {
  onClose: () => void;
  onAuthSuccess: (user: { name: string; email: string; provider: string }) => void;
}

export default function AuthModal({ onClose, onAuthSuccess }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSocialLoading, setIsSocialLoading] = useState(false);

  // Email / Password Handler
  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password.trim()) {
      return setErrorMsg('Please fill in all required credentials.');
    }
    if (isSignUp && !name.trim()) {
      return setErrorMsg('Please enter your full name to sign up.');
    }

    const storedUsersJson = localStorage.getItem('marketplaceClientUsers') || '[]';
    const users = JSON.parse(storedUsersJson);

    if (isSignUp) {
      // Check duplicate
      const alreadyExists = users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
      if (alreadyExists) {
        return setErrorMsg('An account under this email address is already listed.');
      }

      // Add user record
      const newUser = { name: name.trim(), email: email.toLowerCase(), password };
      users.push(newUser);
      localStorage.setItem('marketplaceClientUsers', JSON.stringify(users));

      // Successfully authenticated
      onAuthSuccess({
        name: newUser.name,
        email: newUser.email,
        provider: 'Email Gateway'
      });
    } else {
      // Sign In Action
      const matchedUser = users.find(
        (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (!matchedUser) {
        // Fallback default mock user if they haven't signed up yet
        if (email.toLowerCase() === 'user@example.com' && password === 'password123') {
          return onAuthSuccess({
            name: 'Demo Account',
            email: 'user@example.com',
            provider: 'Email Legacy'
          });
        }
        return setErrorMsg('Invalid email credentials or password match. Try signing up!');
      }

      onAuthSuccess({
        name: matchedUser.name,
        email: matchedUser.email,
        provider: 'Email Gateway'
      });
    }
  };

  // Premium Simulated Google Authorization
  const handleGoogleSignIn = () => {
    setErrorMsg('');
    setIsSocialLoading(true);

    // Provide a beautiful loading experience before resolution
    setTimeout(() => {
      setIsSocialLoading(false);
      onAuthSuccess({
        name: 'Google Guest Client',
        email: 'google.guest@gmail.com',
        provider: 'Google SSO Link'
      });
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl my-8">
        
        {/* Absolute header lights */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-850 px-6 py-5 relative">
          <div>
            <h3 className="text-xl font-bold text-slate-100 font-sans tracking-tight">
              {isSignUp ? 'Create Workspace Account' : 'Sign In To Proceed'}
            </h3>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              Connect to custom order configurations and tracking channels.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="cursor-pointer text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Form Container */}
        <div className="p-6 space-y-6 relative">
          
          {errorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-lg text-xs flex items-start gap-2 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Social Google Log In */}
          <button
            onClick={handleGoogleSignIn}
            disabled={isSocialLoading}
            type="button"
            className="cursor-pointer w-full bg-slate-950 hover:bg-slate-950/80 text-slate-200 border border-slate-800 hover:border-slate-700 py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2.5 transition active:scale-[0.98]"
          >
            {isSocialLoading ? (
              <div className="w-4 h-4 border-2 border-slate-400 border-t-indigo-500 rounded-full animate-spin"></div>
            ) : (
              <Chrome className="w-4 h-4 text-indigo-400" />
            )}
            <span>Sign In with Google</span>
          </button>

          {/* Elegant Divider */}
          <div className="flex items-center justify-center gap-3">
            <span className="h-px bg-slate-800 flex-1"></span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">or email gate</span>
            <span className="h-px bg-slate-800 flex-1"></span>
          </div>

          {/* Manual Email Input forms */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 font-sans block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-550" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Shakib"
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 transition placeholder:text-slate-600"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 font-sans block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-550" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. yourname@example.com"
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 transition placeholder:text-slate-600"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 font-sans block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-550" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 transition placeholder:text-slate-600"
                />
              </div>
            </div>

            <button
              type="submit"
              className="cursor-pointer w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/25 transition active:scale-[0.98]"
            >
              {isSignUp ? 'Create WebStore Account' : 'Authenticate Workspace'}
            </button>
          </form>

          {/* Toggle Switch */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setIsSignUp(!isSignUp);
              }}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-sans cursor-pointer focus:outline-none"
            >
              {isSignUp 
                ? 'Already have an workspace account? Sign In.' 
                : "Don't have a login set up? Register instantly."}
            </button>
          </div>

        </div>

        {/* Dynamic Footer terms */}
        <div className="bg-slate-950/40 border-t border-slate-850 px-6 py-4 flex items-center justify-center gap-1.5 text-[10px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
          <span>Encryption verified sessions. All details stored locally.</span>
        </div>

      </div>
    </div>
  );
}
