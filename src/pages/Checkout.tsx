import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShieldCheck, Lock, ArrowLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export function Checkout() {
  const { items, cartTotal } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Info, 2: Shipping, 3: Payment
  const [isProcessing, setIsProcessing] = useState(false);
  const [email, setEmail] = useState('');

  // Track cart activity when email is entered
  useEffect(() => {
    if (!email || !email.includes('@') || items.length === 0) return;

    const timeoutId = setTimeout(() => {
      fetch('/api/cart/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, items }),
      }).catch(err => console.error('Failed to track cart:', err));
    }, 1000); // Debounce 1 second

    return () => clearTimeout(timeoutId);
  }, [email, items]);

  // Redirect if cart is empty
  if (items.length === 0 && !isProcessing) {
    navigate('/');
    return null;
  }

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) setStep((s) => (s + 1) as 1 | 2 | 3);
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Mark cart as completed
    if (email) {
      try {
        await fetch('/api/cart/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
      } catch (err) {
        console.error('Failed to complete cart:', err);
      }
    }

    setTimeout(() => {
      // Simulate successful payment
      setIsProcessing(false);
      alert('Order placed successfully! This is a demo.');
      navigate('/');
      window.location.reload(); // Reset state
    }, 2000);
  };

  const shippingCost = cartTotal >= 75 ? 0 : 15;
  const taxes = cartTotal * 0.08;
  const finalTotal = cartTotal + shippingCost + taxes;

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col md:flex-row">
      {/* Left Column - Form */}
      <div className="flex-1 bg-white border-r border-neutral-200 px-4 py-8 md:px-12 lg:px-24 md:py-12 overflow-y-auto">
        <div className="max-w-xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="text-xl md:text-2xl font-bold tracking-tighter text-neutral-900">
              Poster Wall Art Pro
            </Link>
            <Link to="/" className="text-sm font-medium text-neutral-500 hover:text-neutral-900 flex items-center">
              <ArrowLeft className="h-4 w-4 mr-1" /> Return to Cart
            </Link>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center justify-between mb-12 relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-neutral-100 -z-10" />
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-neutral-900 -z-10 transition-all duration-500" 
              style={{ width: `${((step - 1) / 2) * 100}%` }}
            />
            
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex flex-col items-center gap-2 bg-white px-2">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
                  step > s ? "bg-neutral-900 text-white" : 
                  step === s ? "bg-neutral-900 text-white ring-4 ring-neutral-100" : 
                  "bg-neutral-100 text-neutral-400"
                )}>
                  {step > s ? <CheckCircle2 className="h-5 w-5" /> : s}
                </div>
                <span className={cn(
                  "text-xs font-medium uppercase tracking-wider",
                  step >= s ? "text-neutral-900" : "text-neutral-400"
                )}>
                  {s === 1 ? 'Info' : s === 2 ? 'Shipping' : 'Payment'}
                </span>
              </div>
            ))}
          </div>

          {/* Express Checkout (Only on Step 1) */}
          {step === 1 && (
            <div className="mb-12">
              <div className="text-center mb-4">
                <span className="text-xs font-medium text-neutral-400 uppercase tracking-widest bg-white px-4">Express Checkout</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <button className="flex items-center justify-center gap-2 bg-black text-white px-4 py-3.5 rounded-xl font-medium hover:bg-neutral-800 transition-colors">
                  <span className="font-bold tracking-tighter">Apple Pay</span>
                </button>
                <button className="flex items-center justify-center gap-2 bg-[#FFC439] text-[#003087] px-4 py-3.5 rounded-xl font-medium hover:bg-[#F4BB36] transition-colors">
                  <span className="font-bold italic tracking-tighter">PayPal</span>
                </button>
              </div>
              
              <div className="relative flex items-center py-8">
                <div className="flex-grow border-t border-neutral-200"></div>
                <span className="flex-shrink-0 mx-4 text-neutral-400 text-xs uppercase tracking-widest">Or continue below</span>
                <div className="flex-grow border-t border-neutral-200"></div>
              </div>
            </div>
          )}

          {/* Forms */}
          <form onSubmit={step === 3 ? handlePayment : handleNextStep}>
            {/* Step 1: Contact & Address */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-bold text-neutral-900 mb-6">Contact Information</h2>
                <div className="space-y-4 mb-10">
                  <input 
                    type="email" 
                    placeholder="Email address (for order tracking)" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 focus:border-transparent outline-none transition-all" 
                  />
                  <label className="flex items-center gap-3 text-sm text-neutral-600">
                    <input type="checkbox" className="w-4 h-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900" />
                    Email me with news and offers
                  </label>
                </div>

                <h2 className="text-xl font-bold text-neutral-900 mb-6">Shipping Address</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="First name" required className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all" />
                    <input type="text" placeholder="Last name" required className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all" />
                  </div>
                  <input type="text" placeholder="Address" required className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all" />
                  <input type="text" placeholder="Apartment, suite, etc. (optional)" className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all" />
                  <div className="grid grid-cols-3 gap-4">
                    <input type="text" placeholder="City" required className="col-span-1 w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all" />
                    <select required className="col-span-1 w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all text-neutral-500">
                      <option value="">State</option>
                      <option value="CA">California</option>
                      <option value="NY">New York</option>
                      <option value="TX">Texas</option>
                    </select>
                    <input type="text" placeholder="ZIP code" required className="col-span-1 w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Shipping Method */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 mb-10 space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500">Contact</span>
                    <span className="text-neutral-900 font-medium">{email || 'user@example.com'}</span>
                    <button type="button" onClick={() => setStep(1)} className="text-neutral-900 underline">Change</button>
                  </div>
                  <div className="border-t border-neutral-200" />
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500">Ship to</span>
                    <span className="text-neutral-900 font-medium truncate max-w-[200px]">123 Main St, New York, NY 10001</span>
                    <button type="button" onClick={() => setStep(1)} className="text-neutral-900 underline">Change</button>
                  </div>
                </div>

                <h2 className="text-xl font-bold text-neutral-900 mb-6">Shipping Method</h2>
                <div className="space-y-4">
                  <label className="flex items-center justify-between p-4 border-2 border-neutral-900 rounded-xl bg-neutral-50 cursor-pointer">
                    <div className="flex items-center gap-4">
                      <input type="radio" name="shipping" defaultChecked className="w-4 h-4 text-neutral-900 focus:ring-neutral-900" />
                      <div>
                        <p className="font-semibold text-neutral-900">Standard Shipping</p>
                        <p className="text-sm text-neutral-500">3-5 business days</p>
                      </div>
                    </div>
                    <span className="font-semibold text-neutral-900">{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
                  </label>
                  
                  <label className="flex items-center justify-between p-4 border border-neutral-200 rounded-xl hover:border-neutral-300 cursor-pointer transition-colors">
                    <div className="flex items-center gap-4">
                      <input type="radio" name="shipping" className="w-4 h-4 text-neutral-900 focus:ring-neutral-900" />
                      <div>
                        <p className="font-medium text-neutral-900">Express Shipping</p>
                        <p className="text-sm text-neutral-500">1-2 business days</p>
                      </div>
                    </div>
                    <span className="font-medium text-neutral-900">$25.00</span>
                  </label>
                </div>
              </motion.div>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h2 className="text-xl font-bold text-neutral-900 mb-2">Payment</h2>
                <p className="text-sm text-neutral-500 mb-6">All transactions are secure and encrypted.</p>
                
                <div className="border border-neutral-200 rounded-xl overflow-hidden">
                  <div className="p-4 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input type="radio" name="payment" defaultChecked className="w-4 h-4 text-neutral-900 focus:ring-neutral-900" />
                      <span className="font-semibold text-neutral-900">Credit Card</span>
                    </div>
                    <div className="flex gap-1">
                      <div className="w-8 h-5 bg-neutral-200 rounded" />
                      <div className="w-8 h-5 bg-neutral-200 rounded" />
                      <div className="w-8 h-5 bg-neutral-200 rounded" />
                    </div>
                  </div>
                  
                  <div className="p-4 bg-white space-y-4">
                    <div className="relative">
                      <input type="text" placeholder="Card number" required className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all" />
                      <Lock className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                    </div>
                    <input type="text" placeholder="Name on card" required className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all" />
                    <div className="grid grid-cols-2 gap-4">
                      <input type="text" placeholder="Expiration date (MM/YY)" required className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all" />
                      <input type="text" placeholder="Security code" required className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-neutral-900 outline-none transition-all" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Navigation Buttons */}
            <div className="mt-10 flex items-center justify-between">
              {step > 1 ? (
                <button type="button" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)} className="text-sm font-medium text-neutral-900 hover:underline flex items-center">
                  <ChevronLeft className="h-4 w-4 mr-1" /> Back
                </button>
              ) : (
                <div />
              )}
              
              <button
                type="submit"
                disabled={isProcessing}
                className={cn(
                  "flex items-center justify-center gap-2 bg-neutral-900 text-white px-8 py-4 rounded-xl font-medium transition-all active:scale-[0.98]",
                  isProcessing ? "opacity-90 cursor-not-allowed" : "hover:bg-neutral-800 hover:shadow-lg hover:-translate-y-0.5",
                  step === 1 ? "w-full md:w-auto" : ""
                )}
              >
                {isProcessing ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                ) : (
                  <>
                    {step === 3 ? `Pay $${finalTotal.toFixed(2)}` : 'Continue'}
                    {step < 3 && <ChevronRight className="h-4 w-4" />}
                  </>
                )}
              </button>
            </div>
            
            {/* Trust Badges */}
            {step === 3 && (
              <div className="mt-8 flex items-center justify-center gap-2 text-neutral-500 text-sm">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Secure Checkout â 30-Day Money-Back Guarantee</span>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Right Column - Order Summary */}
      <div className="w-full md:w-[45%] lg:w-[40%] bg-neutral-50 p-4 md:p-12 lg:p-24 border-t md:border-t-0 border-neutral-200">
        <div className="max-w-md mx-auto md:mx-0 md:sticky md:top-12">
          <h2 className="text-lg font-bold text-neutral-900 mb-6 hidden md:block">Order Summary</h2>
          
          <div className="space-y-4 mb-6">
            {items.map((item) => (
              <div key={item.cartItemId} className="flex gap-4 items-center">
                <div className="relative h-16 w-16 flex-shrink-0 rounded-lg border border-neutral-200 bg-white overflow-hidden">
                  <img src={item.product.images.unframed} alt={item.product.title} className="w-full h-full object-cover" />
                  <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-neutral-900 line-clamp-1">{item.product.title}</h3>
                  <p className="text-xs text-neutral-500">{item.size} â {item.frame.replace('_', ' ')}</p>
                </div>
                <p className="text-sm font-medium text-neutral-900">${(item.product.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-neutral-200 pt-6 space-y-3 text-sm">
            <div className="flex justify-between text-neutral-600">
              <p>Subtotal</p>
              <p className="font-medium text-neutral-900">${cartTotal.toFixed(2)}</p>
            </div>
            <div className="flex justify-between text-neutral-600">
              <p>Shipping</p>
              <p className="font-medium text-neutral-900">{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</p>
            </div>
            <div className="flex justify-between text-neutral-600">
              <p>Estimated taxes</p>
              <p className="font-medium text-neutral-900">${taxes.toFixed(2)}</p>
            </div>
          </div>

          <div className="border-t border-neutral-200 mt-6 pt-6 flex justify-between items-end">
            <p className="text-base font-bold text-neutral-900">Total</p>
            <div className="text-right">
              <p className="text-xs text-neutral-500 mb-1">USD</p>
              <p className="text-2xl font-bold text-neutral-900">${finalTotal.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Missing icon import fallback
function ChevronLeft(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m15 18-6-6 6-6"/>
    </svg>
  );
}
