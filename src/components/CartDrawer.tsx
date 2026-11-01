import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function CartDrawer() {
  const { items, isCartOpen, closeCart, updateQuantity, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();

  // Prevent body scroll when cart is open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isCartOpen]);

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
              <h2 className="text-lg font-semibold tracking-tight text-neutral-900">Your Cart</h2>
              <button
                onClick={closeCart}
                className="p-2 -mr-2 text-neutral-400 hover:text-neutral-900 transition-colors rounded-full hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="px-6 py-4 bg-neutral-50 border-b border-neutral-100">
              {cartTotal >= 75 ? (
                <p className="text-sm font-medium text-emerald-600 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> You've unlocked free shipping!
                </p>
              ) : (
                <>
                  <p className="text-sm text-neutral-600 mb-2">
                    You're <span className="font-semibold text-neutral-900">${(75 - cartTotal).toFixed(2)}</span> away from free shipping.
                  </p>
                  <div className="w-full bg-neutral-200 rounded-full h-1.5">
                    <div
                      className="bg-neutral-900 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min((cartTotal / 75) * 100, 100)}%` }}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                  <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center">
                    <Lock className="h-6 w-6 text-neutral-400" />
                  </div>
                  <p className="text-neutral-500">Your cart is empty.</p>
                  <button
                    onClick={closeCart}
                    className="text-sm font-medium text-neutral-900 underline underline-offset-4"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <ul className="space-y-6">
                  {items.map((item) => (
                    <li key={item.cartItemId} className="flex gap-4">
                      <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-md border border-neutral-100 bg-neutral-50">
                        <img
                          src={item.product.images[item.frame as keyof typeof item.product.images] || item.product.images.unframed}
                          alt={item.product.title}
                          className="h-full w-full object-cover object-center"
                        />
                      </div>

                      <div className="flex flex-1 flex-col">
                        <div>
                          <div className="flex justify-between text-base font-medium text-neutral-900">
                            <h3 className="line-clamp-1">{item.product.title}</h3>
                            <p className="ml-4">${(item.product.price * item.quantity).toFixed(2)}</p>
                          </div>
                          <p className="mt-1 text-sm text-neutral-500">
                            {item.size} â {item.frame.replace('_', ' ')}
                          </p>
                        </div>
                        <div className="flex flex-1 items-end justify-between text-sm">
                          <div className="flex items-center border border-neutral-200 rounded-md">
                            <button
                              onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                              className="p-1 text-neutral-500 hover:text-neutral-900 transition-colors"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="px-3 font-medium text-neutral-900">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                              className="p-1 text-neutral-500 hover:text-neutral-900 transition-colors"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartItemId)}
                            className="font-medium text-neutral-400 hover:text-red-500 transition-colors text-xs uppercase tracking-wider"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Upsell Section */}
              {items.length > 0 && (
                <div className="mt-8 p-4 bg-neutral-50 rounded-xl border border-neutral-100">
                  <h4 className="text-sm font-medium text-neutral-900 mb-3">Frequently Bought Together</h4>
                  <div className="flex gap-4 items-center">
                    <div className="h-16 w-12 bg-neutral-200 rounded overflow-hidden flex-shrink-0">
                      <img src="https://images.unsplash.com/photo-1544457070-4cd773b4d71e?q=80&w=200&auto=format&fit=crop" alt="Frame" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-neutral-900">Premium Oak Frame</p>
                      <p className="text-xs text-neutral-500">+$25.00</p>
                    </div>
                    <button className="text-xs font-semibold bg-white border border-neutral-200 px-3 py-1.5 rounded-full hover:border-neutral-900 transition-colors">
                      Add
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-neutral-100 px-6 py-6 bg-white">
                <div className="flex justify-between text-base font-medium text-neutral-900 mb-4">
                  <p>Subtotal</p>
                  <p>${cartTotal.toFixed(2)}</p>
                </div>
                <p className="text-sm text-neutral-500 mb-6">
                  Shipping and taxes calculated at checkout.
                </p>
                
                {/* Express Checkout Buttons */}
                <div className="space-y-3 mb-4">
                  <button className="w-full flex items-center justify-center gap-2 bg-black text-white px-6 py-3.5 rounded-full font-bold hover:bg-neutral-800 transition-colors shadow-sm">
                    <span>Pay with</span>
                    <span className="font-black tracking-tighter">Apple Pay</span>
                  </button>
                  <button className="w-full flex items-center justify-center gap-2 bg-[#0070ba] text-white px-6 py-3.5 rounded-full font-bold hover:bg-[#003087] transition-colors shadow-sm">
                    <span className="font-black italic">PayPal</span>
                  </button>
                </div>

                <div className="relative flex items-center py-2">
                  <div className="flex-grow border-t border-neutral-200"></div>
                  <span className="flex-shrink-0 mx-4 text-neutral-400 text-xs uppercase tracking-widest">Or</span>
                  <div className="flex-grow border-t border-neutral-200"></div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="mt-4 w-full flex items-center justify-center gap-2 bg-neutral-900 text-white px-6 py-4 rounded-full font-medium hover:bg-neutral-800 transition-all active:scale-[0.98]"
                >
                  Checkout Securely <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
