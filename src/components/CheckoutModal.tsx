/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product, Order } from '../types.js';
import { X, Copy, Check, Send, Sparkles, Building2, Smartphone, ShieldCheck, CalendarRange } from 'lucide-react';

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
  const [whatsappNumber, setWhatsappNumber] = useState('');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/40 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-slate-100 font-sans">
              Checkout & Service Setup
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-sans">
              Fill contact specifics and verify manual deposit to queue construction
            </p>
          </div>
          <button 
            onClick={onClose}
            className="cursor-pointer text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-850 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Success screen */}
        {successOrder ? (
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-2xl">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h4 className="text-2xl font-black text-white font-sans">Checkout Registered!</h4>
              <p className="text-sm text-slate-400 max-w-md mx-auto font-sans">
                Thank you, <span className="text-slate-200 font-semibold">{successOrder.customerName}</span>. Your template request for <span className="text-white font-semibold">"{product.title}"</span> has been scheduled.
              </p>
            </div>

            {/* Tracking Card */}
            <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-xl max-w-md mx-auto space-y-4">
              <div className="text-left space-y-1">
                <span className="text-xs text-slate-500 font-sans block">YOUR SECURE TRACKING ID:</span>
                <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg font-mono">
                  <span className="text-lg font-bold text-indigo-400">{successOrder.id}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(successOrder.id);
                      alert('Tracking ID copied to clipboard!');
                    }}
                    className="cursor-pointer text-slate-400 hover:text-indigo-400 flex items-center gap-1 text-xs"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-900 pt-3 flex justify-between text-xs font-mono text-slate-400">
                <span>Method: {successOrder.paymentMethod}</span>
                <span>TxID: {successOrder.transactionId}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 max-w-sm mx-auto font-sans">
              Our dev department will touch base on WhatsApp <span className="text-slate-400 font-medium">({successOrder.whatsappNumber})</span> within 1-2 hours to receive branding credentials and set up your server mapping.
            </p>

            <button
              onClick={onClose}
              className="cursor-pointer bg-slate-800 hover:bg-slate-700 text-slate-200 px-6 py-2.5 rounded-lg text-sm font-semibold transition"
            >
              Back to Gallery
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            
            {/* Template Summary Card */}
            <div className="flex items-center justify-between bg-slate-950/50 border border-slate-800/80 p-4 rounded-xl">
              <div>
                <span className="text-[10px] text-indigo-400 uppercase tracking-wider font-mono">ORDERING SERVICE</span>
                <h4 className="text-sm font-semibold text-slate-100 font-sans mt-0.5">{product.title}</h4>
              </div>
              <div className="text-right">
                <div className="text-base font-bold text-indigo-400 font-mono">৳{product.price.toLocaleString()} BDT</div>
                <div className="text-[10px] text-slate-500 font-sans">Deployment Fee & Setup</div>
              </div>
            </div>

            {errorMessage && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-lg text-xs leading-relaxed">
                {errorMessage}
              </div>
            )}

            {/* Divided Details: Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left Column: Contact info */}
              <div className="space-y-4">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest border-l-2 border-indigo-500 pl-2 font-sans mb-3">
                  1. Contact Information
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 font-sans">Full Human Name*</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Shakib Al Hasan"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 font-sans flex items-center justify-between">
                    <span>Active WhatsApp Number*</span>
                    <span className="text-[10px] text-indigo-400">For Quick Delivery</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="e.g. +8801700000000"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 font-sans flex items-center justify-between">
                    <span>Imo Account Number <span className="text-slate-500 text-[10px]">(Optional)</span></span>
                  </label>
                  <input
                    type="tel"
                    value={imoNumber}
                    onChange={(e) => setImoNumber(e.target.value)}
                    placeholder="e.g. +8801811111111"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
                  />
                </div>
              </div>

              {/* Right Column: Payment setup */}
              <div className="space-y-4">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest border-l-2 border-indigo-500 pl-2 font-sans mb-3">
                  2. Manual Payment Accounts
                </div>

                <p className="text-xs text-slate-400 font-sans leading-relaxed">
                  Deposit <strong>৳{product.price.toLocaleString()} BDT</strong> to any account below and copy the transaction ID (TxID) to complete the ledger:
                </p>

                <div className="space-y-2.5">
                  {PAYMENT_ACCOUNTS.map((acc, index) => (
                    <div 
                      key={acc.provider} 
                      className="group flex items-center justify-between bg-slate-950/50 border border-slate-850 px-3 py-2 rounded-xl"
                    >
                      <div className="flex items-center space-x-2.5">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                          acc.provider === 'bKash' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/15' :
                          acc.provider === 'Nagad' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/15' :
                          'bg-indigo-500/10 text-indigo-400 border border-indigo-500/15'
                        } font-mono`}>
                          {acc.provider}
                        </span>
                        <div>
                          <span className="text-sm font-mono font-bold text-slate-200 block">{acc.number}</span>
                          <span className="text-[10px] text-slate-500">{acc.type} account</span>
                        </div>
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => handleCopy(acc.number, index)}
                        className="cursor-pointer border border-slate-800 hover:border-indigo-500/30 hover:bg-slate-900 group-hover:bg-slate-900 text-slate-400 hover:text-white p-2 rounded-lg transition-all"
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
            <div className="box-border border-t border-slate-850 pt-5 space-y-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest border-l-2 border-indigo-500 pl-2 font-sans mb-3">
                3. Deposit Information Ledger
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 font-sans">Payment Channel Used*</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 font-sans">Sender Mobile Number*</label>
                  <input
                    type="tel"
                    required
                    value={senderMobile}
                    onChange={(e) => setSenderMobile(e.target.value)}
                    placeholder="Your payment number"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 font-sans">Transaction ID (TxID)*</label>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. AX98GD78W"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600 font-mono"
                  />
                </div>

              </div>
            </div>

            {/* Footer triggers */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-850">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer w-full sm:w-auto px-5 py-2.5 bg-slate-800/60 hover:bg-slate-800 hover:text-white border border-slate-800 rounded-xl text-slate-300 text-xs font-semibold select-none order-2 sm:order-1 transition"
              >
                Cancel Process
              </button>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer w-full sm:w-auto min-w-40 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10 order-1 sm:order-2 transition"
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
