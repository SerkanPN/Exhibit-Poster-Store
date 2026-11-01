import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingBag, Menu, X, Coins, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useTokens } from '../context/TokenContext';
import { cn } from '../lib/utils';
import TokenPurchaseModal from './TokenPurchaseModal';

export function Header() {
  const { openCart, items } = useCart();
  const { tokens, addTokens } = useTokens();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  
  const cartItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              className="p-2 -ml-2 text-neutral-600 hover:text-neutral-900"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Logo */}
          <div className="flex-shrink-0 flex items-center justify-center md:justify-start flex-1 md:flex-none">
            <Link to="/" className="text-2xl font-black tracking-tighter text-neutral-900 uppercase">
              Poster Wall Art Pro
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8 items-center">
            <Link to="/category/movies" className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors">Movies</Link>
            <Link to="/category/music" className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors">Music</Link>
            <Link to="/category/abstract" className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors">Abstract</Link>
            <Link to="/category/bestsellers" className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors">Bestsellers</Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsTokenModalOpen(true)}
              className="hidden sm:flex items-center gap-2 bg-neutral-100 hover:bg-neutral-200 transition-colors px-3 py-1.5 rounded-full text-sm font-bold text-neutral-900 border border-neutral-200"
            >
              <Coins className="w-4 h-4 text-yellow-500" />
              <span>{tokens} Tokens</span>
              <Plus className="w-3 h-3 text-neutral-400" />
            </button>
            <button 
              className="p-2 text-neutral-600 hover:text-neutral-900 transition-colors"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
            >
              <Search className="h-5 w-5" />
            </button>
            <button 
              className="p-2 text-neutral-600 hover:text-neutral-900 transition-colors relative"
              onClick={openCart}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartItemsCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-neutral-900 text-[10px] font-medium text-white">
                  {cartItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Search Bar (Expandable) */}
      <div className={cn(
        "overflow-hidden transition-all duration-300 ease-in-out bg-white border-b border-neutral-100 absolute w-full",
        isSearchOpen ? "max-h-24 py-4" : "max-h-0 py-0 border-transparent"
      )}>
        <div className="max-w-3xl mx-auto px-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
            <input 
              type="text" 
              placeholder="Search for movies, artists, or styles..." 
              className="w-full pl-10 pr-4 py-3 bg-neutral-50 border-none rounded-lg focus:ring-2 focus:ring-neutral-900 outline-none transition-all"
              autoFocus={isSearchOpen}
            />
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-neutral-100 absolute w-full">
          <div className="px-4 pt-2 pb-6 space-y-1">
            <button 
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsTokenModalOpen(true);
              }}
              className="w-full flex items-center justify-between bg-neutral-100 hover:bg-neutral-200 transition-colors px-4 py-3 rounded-lg text-sm font-bold text-neutral-900 mb-4 border border-neutral-200"
            >
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-yellow-500" />
                <span>{tokens} Tokens Available</span>
              </div>
              <Plus className="w-4 h-4 text-neutral-400" />
            </button>
            <Link to="/category/movies" className="block px-3 py-4 text-base font-medium text-neutral-900 border-b border-neutral-100" onClick={() => setIsMobileMenuOpen(false)}>Movies</Link>
            <Link to="/category/music" className="block px-3 py-4 text-base font-medium text-neutral-900 border-b border-neutral-100" onClick={() => setIsMobileMenuOpen(false)}>Music</Link>
            <Link to="/category/bestsellers" className="block px-3 py-4 text-base font-medium text-neutral-900" onClick={() => setIsMobileMenuOpen(false)}>Bestsellers</Link>
          </div>
        </div>
      )}

      <TokenPurchaseModal 
        isOpen={isTokenModalOpen} 
        onClose={() => setIsTokenModalOpen(false)} 
        onPurchase={(amount) => {
          // Simulate purchase success
          setTimeout(() => {
            addTokens(amount);
            alert(`Successfully purchased ${amount} tokens!`);
          }, 1000);
        }} 
      />
    </header>
  );
}
