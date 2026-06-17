/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Order } from '../types.js';
import { Search, MapPin, Calendar, Clock, AlertTriangle, HelpCircle, Phone, ArrowLeft, Cpu, Globe2, ShieldX } from 'lucide-react';

export default function OrderTracker() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    const trimmed = query.trim();
    if (!trimmed) {
      return setErrorMessage('Please enter an Order ID or WhatsApp number.');
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/orders/track/${encodeURIComponent(trimmed)}`);
      if (!response.ok) {
        throw new Error('Transaction search failed. Check inputs.');
      }
      const data = await response.json();
      setOrders(data);
      if (data.length === 0) {
        setErrorMessage('No matching orders found under this ID or WhatsApp number.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Server connection error during database track. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/15">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            Pending Verification
          </span>
        );
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/15">
            <Cpu className="w-3.5 h-3.5 animate-spin" />
            Development In Progress
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/15">
            <Globe2 className="w-3.5 h-3.5" />
            Live & Completed
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/15">
            <ShieldX className="w-3.5 h-3.5" />
            Declined / Invalid TxID
          </span>
        );
      default:
        return null;
    }
  };

  // Status mapping index for stepper
  const getStepIndex = (status: Order['status']) => {
    if (status === 'Pending') return 0;
    if (status === 'Processing') return 1;
    if (status === 'Completed') return 2;
    return -1; // Rejected or invalid
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      
      {/* Tracker Heading */}
      <div className="text-center space-y-2">
        <h3 className="text-3xl font-bold tracking-tight text-white font-sans">
          Track Your Order
        </h3>
        <p className="text-sm text-slate-400 max-w-sm mx-auto font-sans">
          Be informed about verification, design stages, and staging host deployment.
        </p>
      </div>

      {/* Track form */}
      <div className="glass-panel border-slate-800 p-6 rounded-2xl bg-slate-950/40">
        <form onSubmit={handleTrackSubmit} className="space-y-4">
          <label className="text-xs font-semibold text-slate-300 block font-sans">
            SEARCH DATABASE BY ORDER ID OR WHATSAPP NUMBER
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. ORD-17382 or +8801700000000"
                className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none transition-colors font-mono"
              />
              <Search className="w-4.5 h-4.5 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="cursor-pointer bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-6 rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Searching Logs...
                </>
              ) : (
                'Fetch Status'
              )}
            </button>
          </div>

          {errorMessage && (
            <div className="text-rose-400 bg-rose-500/10 border border-rose-500/20 text-xs py-2 px-3 rounded-lg leading-relaxed">
              {errorMessage}
            </div>
          )}
        </form>
      </div>

      {/* Tracker Results */}
      {orders && orders.length > 0 && (
        <div className="space-y-6">
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase font-sans">
            FOUND {orders.length} SYSTEM RECORDS:
          </div>

          {orders.map((o) => {
            const stepIndex = getStepIndex(o.status);
            return (
              <div 
                key={o.id}
                className="bg-slate-950/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
              >
                {/* Header Block */}
                <div className="bg-slate-950/40 border-b border-slate-900 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-sans tracking-widest block uppercase font-mono">ORDER SPECIFICATION</span>
                    <h4 className="text-lg font-bold text-white font-sans">{o.productTitle}</h4>
                  </div>
                  <div>
                    {getStatusBadge(o.status)}
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  
                  {/* Status Progress Stepper (Only if not rejected) */}
                  {stepIndex >= 0 ? (
                    <div className="py-4 px-1">
                      <div className="relative flex items-center justify-between">
                        {/* Connecting Line */}
                        <div className="absolute left-[3%] right-[3%] top-1/2 -translate-y-1/2 h-0.5 bg-slate-800 -z-10"></div>
                        <div 
                          className="absolute left-[3%] top-1/2 -translate-y-1/2 h-0.5 bg-indigo-600 -z-10 transition-all duration-500"
                          style={{ width: `${stepIndex === 0 ? '0%' : stepIndex === 1 ? '50%' : '94%'}` }}
                        ></div>

                        {/* Step 1: Pending */}
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold transition-all ${
                            stepIndex >= 0 
                              ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                              : 'bg-slate-950 border-slate-800 text-slate-500'
                          }`}>
                            1
                          </div>
                          <span className="text-[11px] font-semibold text-slate-300 mt-2 font-sans text-center">Verification</span>
                        </div>

                        {/* Step 2: Processing */}
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold transition-all ${
                            stepIndex >= 1 
                              ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                              : 'bg-slate-950 border-slate-800 text-slate-500'
                          }`}>
                            2
                          </div>
                          <span className="text-[11px] font-semibold text-slate-300 mt-2 font-sans text-center">Development</span>
                        </div>

                        {/* Step 3: Completed */}
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold transition-all ${
                            stepIndex >= 2 
                              ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                              : 'bg-slate-950 border-slate-800 text-slate-500'
                          }`}>
                            3
                          </div>
                          <span className="text-[11px] font-semibold text-slate-300 mt-2 font-sans text-center">Deployment Live</span>
                        </div>

                      </div>
                    </div>
                  ) : (
                    <div className="bg-rose-500/10 border border-rose-500/15 p-4 rounded-xl flex items-start space-x-3 text-xs leading-relaxed text-rose-300">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <strong>Manual Pay Verification Rejected:</strong> Custom authentication marks matching your TxID string <code className="font-mono bg-rose-500/10 px-1 border border-rose-500/10 rounded">{o.transactionId}</code> as invalid or unverified. If you believe this is a mistake, please reach out to customer help.
                      </div>
                    </div>
                  )}

                  {/* Info table Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950/40 border border-slate-900 p-4 rounded-xl font-mono text-xs">
                    <div className="space-y-1">
                      <span className="text-slate-500 block">ID:</span>
                      <span className="text-indigo-400 font-bold">{o.id}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-slate-500 block">Order Price:</span>
                      <span className="text-white font-bold">৳{o.price.toLocaleString()}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-slate-500 block">WhatsApp:</span>
                      <span className="text-slate-300">{o.whatsappNumber}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-slate-500 block">Date Filed:</span>
                      <span className="text-slate-400">{new Date(o.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className="border-t border-slate-900 pt-4 flex flex-col sm:flex-row justify-between text-xs text-slate-400 space-y-2 sm:space-y-0 font-sans">
                    <div>
                      Channel: <span className="text-slate-200 font-semibold">{o.paymentMethod}</span> ({o.senderMobile})
                    </div>
                    <div>
                      TxID: <span className="text-indigo-300 font-mono font-bold bg-indigo-500/5 border border-indigo-500/10 px-2 py-0.5 rounded">{o.transactionId}</span>
                    </div>
                  </div>

                </div>

                {/* Follow up Action Help Footer */}
                <div className="bg-slate-950/20 px-5 py-3 border-t border-slate-900 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center text-xs text-indigo-400">
                  <span className="font-medium">Need immediate assistance or branding update?</span>
                  <a
                    href={`https://wa.me/8801972400144?text=Hi,%20I%20am%20tracking%20my%20Order%20ID%20${o.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="cursor-pointer text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 mt-1 sm:mt-0"
                  >
                    <Phone className="w-3.5 h-3.5 text-indigo-400" />
                    Contact Developer Live
                  </a>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
