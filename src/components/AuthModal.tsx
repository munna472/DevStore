/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Mail, Lock, User, Phone, LogIn, UserPlus, Key, Clipboard, Check, AlertCircle, ShieldCheck } from 'lucide-react';

interface AuthModalProps {
  onClose: () => void;
  onAuthSuccess: (user: { name: string; email: string; provider: string; phone?: string }) => void;
}

export default function AuthModal({ onClose, onAuthSuccess }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSocialLoading, setIsSocialLoading] = useState(false);

  // Email / Password Form Submit Handler
  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password.trim()) {
      return setErrorMsg('Please fill in all required credentials.');
    }
    if (isSignUp && !name.trim()) {
      return setErrorMsg('Please enter your full name to register.');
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
      const newUser = { 
        name: name.trim(), 
        email: email.toLowerCase(), 
        password, 
        phone: phone.trim() 
      };
      users.push(newUser);
      localStorage.setItem('marketplaceClientUsers', JSON.stringify(users));

      // Successfully authenticated
      onAuthSuccess({
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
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
            phone: '01972400144',
            provider: 'Email Legacy'
          });
        }
        return setErrorMsg('Invalid email credentials or password match. Try registering.');
      }

      onAuthSuccess({
        name: matchedUser.name,
        email: matchedUser.email,
        phone: matchedUser.phone,
        provider: 'Email Gateway'
      });
    }
  };

  // Google Login simulation
  const handleGoogleSignIn = () => {
    setErrorMsg('');
    setIsSocialLoading(true);

    setTimeout(() => {
      setIsSocialLoading(false);
      onAuthSuccess({
        name: 'Google User',
        email: 'user.google@gmail.com',
        phone: '01972400144',
        provider: 'Google SSO Link'
      });
    }, 1000);
  };

  // Fast paste simulation or focus feedback helper
  const handleCopyFieldFeedback = (fieldName: string, text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto font-sans">
      
      {/* Outer border container matches Murubbi Modal precisely */}
      <div className="relative w-full max-w-[430px] bg-[#11121d] border-2 border-purple-900/40 rounded-[28px] overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.15)] my-8">
        
        {/* Subtle top ambient purple light */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-purple-950/40 px-6 py-4.5 relative">
          <div className="flex items-center gap-2.5">
            <span className="p-1 rounded-full text-purple-400">
              <User className="w-5 h-5" />
            </span>
            <span className="text-lg font-bold text-slate-100 tracking-tight font-sans">
              Account
            </span>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="cursor-pointer text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-900 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Container */}
        <div className="px-6 py-5 space-y-5 relative">
          
          {errorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-xs flex items-start gap-2 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Login/Register Swapper matching screenshots exactly */}
          <div className="grid grid-cols-2 bg-[#0c0d14] p-1.5 rounded-2xl border border-purple-950/30">
            <button
              onClick={() => {
                setErrorMsg('');
                setIsSignUp(false);
              }}
              className={`cursor-pointer py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all outline-none ${
                !isSignUp 
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' 
                  : 'text-slate-450 hover:text-slate-200'
              }`}
            >
              <LogIn className="w-4 h-4" />
              Login
            </button>
            <button
              onClick={() => {
                setErrorMsg('');
                setIsSignUp(true);
              }}
              className={`cursor-pointer py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all outline-none ${
                isSignUp 
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' 
                  : 'text-slate-450 hover:text-slate-200'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Register
            </button>
          </div>

          {/* Main Credentials Inputs */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            
            {/* 1. Name field (Register only) */}
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-purple-400" />
                  Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter Name"
                    className="w-full text-xs font-sans bg-[#0c0d14] border border-purple-950/20 hover:border-purple-900/40 focus:border-purple-500 rounded-xl pl-3 pr-10 py-3 text-slate-100 focus:outline-none transition placeholder:text-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyFieldFeedback('name', name)}
                    className="absolute right-3.5 top-3.5 text-slate-600 hover:text-purple-400 transition"
                    title="Copy input text"
                  >
                    {copiedField === 'name' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Clipboard className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* 2. Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-purple-400" />
                Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Email"
                  className="w-full text-xs font-sans bg-[#0c0d14] border border-purple-950/20 hover:border-purple-900/40 focus:border-purple-500 rounded-xl pl-3 pr-10 py-3 text-slate-100 focus:outline-none transition placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => handleCopyFieldFeedback('email', email)}
                  className="absolute right-3.5 top-3.5 text-slate-600 hover:text-purple-400 transition"
                  title="Copy input text"
                >
                  {copiedField === 'email' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Clipboard className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* 3. Phone Field (Register only) */}
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-purple-400" />
                  Phone
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter WhatsApp / Imo number"
                    className="w-full text-xs font-sans bg-[#0c0d14] border border-purple-950/20 hover:border-purple-900/40 focus:border-purple-500 rounded-xl pl-3 pr-10 py-3 text-slate-100 focus:outline-none transition placeholder:text-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyFieldFeedback('phone', phone)}
                    className="absolute right-3.5 top-3.5 text-slate-600 hover:text-purple-400 transition"
                    title="Copy input text"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Clipboard className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* 4. Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-purple-400" />
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Password"
                  className="w-full text-xs font-sans bg-[#0c0d14] border border-purple-950/20 hover:border-purple-900/40 focus:border-purple-500 rounded-xl pl-3 pr-10 py-3 text-slate-100 focus:outline-none transition placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => handleCopyFieldFeedback('password', password)}
                  className="absolute right-3.5 top-3.5 text-slate-600 hover:text-purple-400 transition"
                  title="Copy input text"
                >
                  {copiedField === 'password' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Clipboard className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Action submit button matching the sleek mint green style from screenshots */}
            <button
              type="submit"
              className="cursor-pointer w-full mt-2 bg-[#10b981] hover:bg-[#0da472] active:scale-[0.98] text-white py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-emerald-900/20 hover:shadow-emerald-900/40"
            >
              {isSignUp ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  Register Account
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Bottom links */}
          <div className="text-center pt-2">
            {!isSignUp ? (
              <button
                type="button"
                onClick={() => alert('Instructions to reset your password have been sent to your email.')}
                className="text-xs text-slate-450 hover:text-purple-400 font-sans flex items-center justify-center gap-1.5 mx-auto px-4 py-1 transition cursor-pointer"
              >
                <Key className="w-3.5 h-3.5 text-slate-500" />
                Forgot Password?
              </button>
            ) : (
              <div className="text-[10px] text-slate-500 flex items-center justify-center gap-1 mx-auto py-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Secured registration index
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
