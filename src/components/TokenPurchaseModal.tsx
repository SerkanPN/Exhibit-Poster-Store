import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Coins, CheckCircle2 } from 'lucide-react';

interface TokenPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchase: (amount: number) => void;
}

const PACKAGES = [
  { id: 1, tokens: 1, price: 1.00, popular: false },
  { id: 5, tokens: 5, price: 4.50, popular: true, save: "10%" },
  { id: 10, tokens: 10, price: 8.00, popular: false, save: "20%" },
];

export default function TokenPurchaseModal({ isOpen, onClose, onPurchase }: TokenPurchaseModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-neutral-100"
        >
          <div className="flex items-center justify-between p-6 border-b border-neutral-100">
            <h2 className="text-2xl font-black text-neutral-900 flex items-center gap-2">
              <Coins className="w-6 h-6 text-yellow-500" />
              Get More Tokens
            </h2>
            <button 
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-8">
            <div className="text-center mb-8">
              <h3 className="text-xl font-bold text-neutral-900 mb-2">Fuel Your Creativity</h3>
              <p className="text-neutral-500">1 Token = 1 Custom AI-Generated Poster Masterpiece.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PACKAGES.map((pkg) => (
                <div 
                  key={pkg.id}
                  className={`relative p-6 rounded-2xl border-2 transition-all flex flex-col ${
                    pkg.popular 
                      ? 'border-neutral-900 bg-neutral-900 text-white shadow-xl scale-105 z-10' 
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  {pkg.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-yellow-400 text-yellow-900 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                      Most Popular
                    </div>
                  )}
                  
                  <div className="text-center mb-6">
                    <div className="flex items-center justify-center gap-1 mb-2">
                      <Coins className={`w-6 h-6 ${pkg.popular ? 'text-yellow-400' : 'text-yellow-500'}`} />
                      <span className={`text-3xl font-black ${pkg.popular ? 'text-white' : 'text-neutral-900'}`}>
                        {pkg.tokens}
                      </span>
                    </div>
                    <p className={`text-sm font-medium ${pkg.popular ? 'text-neutral-300' : 'text-neutral-500'}`}>
                      {pkg.tokens === 1 ? 'Token' : 'Tokens'}
                    </p>
                  </div>

                  <div className="text-center mb-6 flex-1">
                    <span className={`text-2xl font-bold ${pkg.popular ? 'text-white' : 'text-neutral-900'}`}>
                      ${pkg.price.toFixed(2)}
                    </span>
                    {pkg.save && (
                      <p className={`text-xs mt-1 font-bold ${pkg.popular ? 'text-emerald-400' : 'text-emerald-600'}`}>
                        Save {pkg.save}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      onPurchase(pkg.id);
                      onClose();
                    }}
                    className={`w-full py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 ${
                      pkg.popular
                        ? 'bg-white text-neutral-900 hover:bg-neutral-100'
                        : 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200'
                    }`}
                  >
                    Buy Now
                  </button>
                </div>
              ))}
            </div>
            
            <div className="mt-8 flex items-center justify-center gap-4 text-sm text-neutral-500">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Secure Checkout</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Instant Delivery</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
