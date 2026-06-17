/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product, Order } from '../types.js';
import { X, Copy, Check, Send, Sparkles, Building2, Smartphone, ShieldCheck, Flame } from 'lucide-react';

interface CheckoutModalProps {
  product: Product | null;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
}

// Configurable local payment details
const PAYMENT_ACCOUNTS = [
  { provider: 'bKash', number: '01789-505439', type: 'Personal' },
  { provider: 'Nagad', number: '01789-505439', type: 'Personal' }
];

export default function CheckoutModal({ product, onClose, onOrderSuccess }: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState(() => {
    try {
      const saved = localStorage.getItem('activeUserSession');
      if (saved) {
        const user = JSON.parse(saved);
        return user.name || '';
      }
    } catch (e) {}
    return '';
  });
  const [whatsappNumber, setWhatsappNumber] = useState(() => {
    try {
      const saved = localStorage.getItem('activeUserSession');
      if (saved) {
        const user = JSON.parse(saved);
        return user.phone || '';
      }
    } catch (e) {}
    return '';
  });
  const [imoNumber, setImoNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Rocket'>('bKash');
  const [senderMobile, setSenderMobile] = useState('');
  const [transactionId, setTransactionId] = useState('');
  
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);

  if (!product) return null;

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text.replace(/[^0-9]/g, ''));
    setCopiedIndex(index);
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    // Validations
    if (!customerName.trim()) return setErrorMessage('Customer name is required.');
    if (!whatsappNumber.trim()) return setErrorMessage('Active WhatsApp number is required.');
    if (!senderMobile.trim()) return setErrorMessage('Payment sender mobile number is required.');
    if (!transactionId.trim()) return setErrorMessage('Payment Transaction ID (TxID) is required.');

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          whatsappNumber: whatsappNumber.trim(),
          imoNumber: imoNumber.trim(),
          productId: product.id,
          productTitle: product.title,
          price: product.price,
          paymentMethod,
          senderMobile: senderMobile.trim(),
          transactionId: transactionId.trim().toUpperCase()
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Server rejected checkout transaction');
      }

      setSuccessOrder(result.order);
      onOrderSuccess(result.order);
    } catch (err: any) {
      setErrorMessage(err.message || 'Network lookup error while filing checkout order. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto font-sans text-slate-100">
      
      <div className="relative w-full max-w-2xl bg-[#11121d] border-2 border-purple-900/40 rounded-[28px] overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.15)] my-8">
        
        {/* Subtle top ambient lighting */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-purple-600/15 rounded-full blur-3xl pointer-events-none"></div>

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-purple-950/40 bg-[#0d0e14]/50 px-6 py-4.5 relative">
          <div>
            <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
              <Building2 className="w-5 h-5 text-purple-400" />
              Checkout & Service Setup
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Fill contact specifics and verify manual deposit to queue construction
            </p>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="cursor-pointer text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-900 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Success screen */}
        {successOrder ? (
          <div className="p-8 text-center space-y-6 relative">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-2xl shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h4 className="text-2xl font-black text-white uppercase tracking-tight">Checkout Registered!</h4>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Thank you, <span className="text-purple-300 font-bold">{successOrder.customerName}</span>. Your template request for <span className="text-white font-bold">"{product.title}"</span> has been scheduled.
              </p>
            </div>

            {/* Tracking Card */}
            <div className="bg-[#0b0c13] border border-purple-950/40 p-5 rounded-2xl max-w-md mx-auto space-y-4 shadow-xl">
              <div className="text-left space-y-1">
                <span className="text-[10px] text-purple-400 uppercase tracking-wider font-mono font-bold block">YOUR SECURE TRACKING ID:</span>
                <div className="flex items-center justify-between bg-[#07080f] border border-purple-950/60 px-3.5 py-2.5 rounded-xl font-mono">
                  <span className="text-lg font-black text-[#10b981]">{successOrder.id}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(successOrder.id);
                      alert('Tracking ID copied to clipboard!');
                    }}
                    className="cursor-pointer text-slate-400 hover:text-purple-400 flex items-center gap-1 text-xs font-bold"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>
              </div>

              <div className="border-t border-purple-950/25 pt-3.5 flex justify-between text-xs font-mono text-slate-500">
                <span>Method: {successOrder.paymentMethod}</span>
                <span>TxID: {successOrder.transactionId}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Our dev department will touch base on WhatsApp <span className="text-purple-300 font-bold">({successOrder.whatsappNumber})</span> within 1-2 hours to receive branding credentials and set up your server mapping.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer bg-purple-600 hover:bg-purple-500 text-white font-bold px-8 py-3 rounded-xl text-xs sm:text-sm shadow-lg shadow-purple-600/20 hover:shadow-purple-600/35 transition"
            >
              Back to Gallery
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6 relative">
            
            {/* Template Summary Card */}
            <div className="flex items-center justify-between bg-[#0a0b12] border border-purple-950/30 p-4.5 rounded-2xl">
              <div>
                <span className="text-[9px] text-[#a855f7] uppercase tracking-widest font-mono font-bold">ORDERING SERVICE</span>
                <h4 className="text-sm font-black text-white uppercase tracking-tight mt-0.5">{product.title}</h4>
              </div>
              <div className="text-right">
                <div className="text-base sm:text-lg font-black text-emerald-400 font-mono">৳{product.price.toLocaleString()} BDT</div>
                <div className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">Deployment & Setup Fee</div>
              </div>
            </div>

            {errorMessage && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-xs leading-relaxed">
                {errorMessage}
              </div>
            )}

            {/* Divided Details: Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left Column: Contact info */}
              <div className="space-y-4.5">
                <div className="text-xs font-black text-white hover:text-purple-300 transition-colors uppercase tracking-widest border-l-4 border-purple-500 pl-3 font-sans mb-3">
                  1. Contact Information
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Full Customer Name*</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Shakib Al Hasan"
                    className="w-full bg-[#0c0d14] border border-purple-950/20 rounded-xl px-3.5 py-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500 transition-colors placeholder:text-slate-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 flex items-center justify-between">
                    <span>Active WhatsApp Number*</span>
                    <span className="text-[10px] text-purple-400 font-bold">For Delivery Routing</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="e.g. +8801700000000"
                    className="w-full bg-[#0c0d14] border border-purple-950/20 rounded-xl px-3.5 py-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500 transition-colors placeholder:text-slate-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 flex items-center justify-between">
                    <span>Imo Account Number <span className="text-slate-500 text-[10px]">(Optional)</span></span>
                  </label>
                  <input
                    type="tel"
                    value={imoNumber}
                    onChange={(e) => setImoNumber(e.target.value)}
                    placeholder="e.g. +8801811111111"
                    className="w-full bg-[#0c0d14] border border-purple-950/20 rounded-xl px-3.5 py-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500 transition-colors placeholder:text-slate-600"
                  />
                </div>
              </div>

              {/* Right Column: Payment setup */}
              <div className="space-y-4.5">
                <div className="text-xs font-black text-white hover:text-purple-300 transition-colors uppercase tracking-widest border-l-4 border-purple-500 pl-3 font-sans mb-3">
                  2. Deposit Manual Ledger
                </div>

                <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                  Deposit <strong>৳{product.price.toLocaleString()} BDT</strong> to any account below and copy the transaction ID (TxID) to complete verification:
                </p>

                <div className="space-y-2.5">
                  {PAYMENT_ACCOUNTS.map((acc, index) => (
                    <div 
                      key={acc.provider} 
                      className="group flex items-center justify-between bg-[#0b0c13] border border-purple-950/20 px-3.5 py-2.5 rounded-xl shadow-inner"
                    >
                      <div className="flex items-center space-x-2.5">
                        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                          acc.provider === 'bKash' ? 'bg-pink-500/15 text-pink-400 border border-pink-500/25' :
                          acc.provider === 'Nagad' ? 'bg-orange-500/15 text-orange-400 border border-orange-500/25' :
                          'bg-purple-500/15 text-purple-400 border border-purple-500/25'
                        } font-mono tracking-wider`}>
                          {acc.provider}
                        </span>
                        <div>
                          <span className="text-xs sm:text-sm font-mono font-bold text-slate-200 block">{acc.number}</span>
                          <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold font-mono">{acc.type} card</span>
                        </div>
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => handleCopy(acc.number, index)}
                        className="cursor-pointer border border-purple-950/30 hover:border-purple-500/50 hover:bg-purple-950/40 text-slate-400 hover:text-white p-2 rounded-lg transition-all"
                        title="Copy account phone number"
                      >
                        {copiedIndex === index ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Section 3: Verification credentials */}
            <div className="box-border border-t border-purple-950/20 pt-5 space-y-4">
              <div className="text-xs font-black text-white hover:text-purple-300 transition-colors uppercase tracking-widest border-l-4 border-purple-500 pl-3 font-sans mb-3">
                3. Deposit Information Ledger
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5">
                
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Payment Channel Used*</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full bg-[#0c0d14] border border-purple-950/20 rounded-xl px-3.5 py-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500 transition-colors"
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Sender Mobile Number*</label>
                  <input
                    type="tel"
                    required
                    value={senderMobile}
                    onChange={(e) => setSenderMobile(e.target.value)}
                    placeholder="Your payment number"
                    className="w-full bg-[#0c0d14] border border-purple-950/20 rounded-xl px-3.5 py-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500 transition-colors placeholder:text-slate-600 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Transaction ID (TxID)*</label>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. AX98GD78W"
                    className="w-full bg-[#0c0d14] border border-purple-950/20 rounded-xl px-3.5 py-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500 transition-colors placeholder:text-slate-600 font-mono"
                  />
                </div>

              </div>
            </div>

            {/* Footer triggers */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-purple-950/20">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer w-full sm:w-auto px-5 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-purple-950/30 rounded-xl text-xs font-bold order-2 sm:order-1 transition-all"
              >
                Cancel Process
              </button>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer w-full sm:w-auto min-w-[200px] px-6 py-3 bg-[#10b981] hover:bg-[#0da472] disabled:bg-emerald-950 disabled:text-slate-400 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-900/10 order-1 sm:order-2 transition-all"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Recording Ticket...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Submit Website Purchase
                  </>
                )}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
}
