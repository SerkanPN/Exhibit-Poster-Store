import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Truck, ShieldCheck, ChevronRight, ArrowLeft } from 'lucide-react';
import { PRODUCTS } from '../data/mockData';
import { useCart } from '../context/CartContext';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

const SIZES = ['12x18"', '18x24"', '24x36"'];
const FRAMES = [
  { id: 'unframed', label: 'Unframed', price: 0 },
  { id: 'black_frame', label: 'Black Frame', price: 45 },
  { id: 'wood_frame', label: 'Oak Frame', price: 55 },
];

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const product = PRODUCTS.find((p) => p.id === id) || PRODUCTS[0]; // Fallback for demo
  
  const [selectedSize, setSelectedSize] = useState(SIZES[1]);
  const [selectedFrame, setSelectedFrame] = useState(FRAMES[0].id);
  const [activeImage, setActiveImage] = useState<string>(product.images.lifestyle);
  const [isAdding, setIsAdding] = useState(false);

  // Update active image when frame changes
  useEffect(() => {
    if (selectedFrame === 'unframed') {
      setActiveImage(product.images.lifestyle);
    } else {
      setActiveImage(product.images[selectedFrame as keyof typeof product.images] || product.images.lifestyle);
    }
  }, [selectedFrame, product]);

  const handleAddToCart = () => {
    setIsAdding(true);
    setTimeout(() => {
      addToCart(product, selectedSize, selectedFrame);
      setIsAdding(false);
    }, 400); // Simulate network/animation delay
  };

  const currentPrice = product.price + (FRAMES.find(f => f.id === selectedFrame)?.price || 0);

  // Calculate estimated delivery
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 5);
  const deliveryString = deliveryDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="bg-white min-h-screen pb-32 md:pb-0">
      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <nav className="flex text-sm text-neutral-500">
          <button onClick={() => navigate(-1)} className="flex items-center hover:text-neutral-900 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </button>
          <span className="mx-2">/</span>
          <span className="capitalize">{product.category}</span>
          <span className="mx-2">/</span>
          <span className="text-neutral-900 truncate max-w-[200px]">{product.title}</span>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24">
          
          {/* Immersive Mockup Gallery */}
          <div className="flex flex-col gap-4 md:sticky md:top-24 h-fit">
            <motion.div 
              key={activeImage}
              initial={{ opacity: 0.8, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="aspect-[4/5] md:aspect-square bg-neutral-100 rounded-2xl overflow-hidden relative"
            >
              <img
                src={activeImage}
                alt={product.title}
                className="w-full h-full object-cover"
                loading="eager"
              />
              {/* Zoom hint */}
              <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium text-neutral-900 shadow-sm">
                Hover to zoom
              </div>
            </motion.div>
            
            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-4">
              {Object.entries(product.images).map(([key, url]) => (
                <button
                  key={key}
                  onClick={() => setActiveImage(url)}
                  className={cn(
                    "aspect-square rounded-xl overflow-hidden border-2 transition-all",
                    activeImage === url ? "border-neutral-900" : "border-transparent hover:border-neutral-200"
                  )}
                >
                  <img src={url} alt={`${product.title} ${key}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info & Selling Engine */}
          <div className="flex flex-col py-4 md:py-10">
            {/* Scarcity / Urgency */}
            <div className="flex flex-wrap gap-2 mb-4">
              {product.scarcityText && (
                <span className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-800">
                  {product.scarcityText}
                </span>
              )}
              {product.urgencyText && (
                <span className="inline-flex items-center rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
                  {product.urgencyText}
                </span>
              )}
            </div>

            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-neutral-900 mb-2">
              {product.title}
            </h1>
            
            {/* Social Proof */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex text-neutral-900">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-current' : 'text-neutral-300'}`} />
                ))}
              </div>
              <span className="text-sm font-medium text-neutral-900">{product.rating}</span>
              <span className="text-sm text-neutral-500 underline underline-offset-4 cursor-pointer">
                ({product.reviewsCount} reviews)
              </span>
            </div>

            <p className="text-2xl font-semibold text-neutral-900 mb-8">
              ${currentPrice.toFixed(2)}
            </p>

            <p className="text-base text-neutral-600 mb-10 leading-relaxed">
              {product.description}
            </p>

            {/* Frictionless Variant Selection */}
            <div className="space-y-8 mb-10">
              {/* Size Selection */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm font-medium text-neutral-900 uppercase tracking-wider">Select Size</h3>
                  <button className="text-xs text-neutral-500 underline underline-offset-4">Size Guide</button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {SIZES.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "py-4 px-2 text-sm font-medium rounded-xl border-2 transition-all text-center",
                        selectedSize === size
                          ? "border-neutral-900 bg-neutral-900 text-white"
                          : "border-neutral-200 bg-white text-neutral-900 hover:border-neutral-300"
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Frame Selection */}
              <div>
                <h3 className="text-sm font-medium text-neutral-900 uppercase tracking-wider mb-3">Frame Style</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {FRAMES.map((frame) => (
                    <button
                      key={frame.id}
                      onClick={() => setSelectedFrame(frame.id)}
                      className={cn(
                        "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                        selectedFrame === frame.id
                          ? "border-neutral-900 bg-neutral-50"
                          : "border-neutral-200 bg-white hover:border-neutral-300"
                      )}
                    >
                      {/* Visual Swatch */}
                      <div className={cn(
                        "w-12 h-12 rounded-full mb-3 border-4 border-white shadow-sm",
                        frame.id === 'unframed' ? "bg-neutral-100" :
                        frame.id === 'black_frame' ? "bg-neutral-900" :
                        "bg-[#8B4513]"
                      )} />
                      <span className="text-sm font-medium text-neutral-900">{frame.label}</span>
                      <span className="text-xs text-neutral-500 mt-1">
                        {frame.price === 0 ? 'Included' : `+$${frame.price}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Clear Shipping Info */}
            <div className="bg-neutral-50 rounded-2xl p-6 mb-8 border border-neutral-100">
              <div className="flex items-start gap-4 mb-4">
                <Truck className="h-6 w-6 text-neutral-900 shrink-0" />
                <div>
                  <h4 className="text-sm font-semibold text-neutral-900">Free Express Shipping</h4>
                  <p className="text-sm text-neutral-600 mt-1">
                    Order now and get it by <span className="font-semibold text-neutral-900">{deliveryString}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <ShieldCheck className="h-6 w-6 text-neutral-900 shrink-0" />
                <div>
                  <h4 className="text-sm font-semibold text-neutral-900">30-Day Returns</h4>
                  <p className="text-sm text-neutral-600 mt-1">
                    Not quite right? Return it for a full refund. No questions asked.
                  </p>
                </div>
              </div>
            </div>

            {/* Sticky Add to Cart (Mobile) / Regular (Desktop) */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-neutral-200 md:static md:p-0 md:bg-transparent md:border-none z-30">
              <button
                onClick={handleAddToCart}
                disabled={isAdding}
                className={cn(
                  "w-full flex items-center justify-center gap-2 bg-neutral-900 text-white px-8 py-5 rounded-full text-lg font-medium transition-all active:scale-[0.98]",
                  isAdding ? "opacity-90 cursor-not-allowed" : "hover:bg-neutral-800 hover:shadow-lg hover:-translate-y-0.5"
                )}
              >
                {isAdding ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
                  />
                ) : (
                  <>Add to Cart â ${currentPrice.toFixed(2)}</>
                )}
              </button>
              
              {/* Express Checkout Hint */}
              <div className="hidden md:flex items-center justify-center gap-4 mt-4 text-neutral-400">
                <span className="text-xs font-medium uppercase tracking-widest">Secure Checkout With</span>
                <div className="flex gap-2">
                  <span className="px-2 py-1 bg-neutral-100 rounded text-xs font-bold text-neutral-900">Pay</span>
                  <span className="px-2 py-1 bg-neutral-100 rounded text-xs font-bold text-neutral-900">G Pay</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
      
      {/* Photo-first Reviews Section */}
      <section className="border-t border-neutral-100 mt-24 py-24 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tighter text-neutral-900 mb-4">Real Rooms. Real Art.</h2>
              <div className="flex items-center gap-2">
                <div className="flex text-neutral-900">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-current" />
                  ))}
                </div>
                <span className="text-lg font-medium text-neutral-900">4.9/5</span>
                <span className="text-neutral-500">Based on {product.reviewsCount} reviews</span>
              </div>
            </div>
            <button className="hidden md:block text-sm font-medium text-neutral-900 hover:underline underline-offset-4">
              Write a Review
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-100">
                <div className="aspect-square rounded-xl overflow-hidden mb-6 bg-neutral-100">
                  <img src={product.images.lifestyle} alt="Customer photo" className="w-full h-full object-cover" />
                </div>
                <div className="flex text-neutral-900 mb-3">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <h4 className="font-semibold text-neutral-900 mb-2">Absolutely stunning piece</h4>
                <p className="text-sm text-neutral-600 mb-4 line-clamp-3">
                  "The print quality is incredible. The colors pop exactly like they do on the screen, and the oak frame feels very premium. It completely transformed my living room. Shipping was fast and packaging was super secure."
                </p>
                <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">Sarah M. â Verified Buyer</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
