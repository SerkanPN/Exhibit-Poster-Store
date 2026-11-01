import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { CartDrawer } from './CartDrawer';

export function Layout() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 font-sans selection:bg-neutral-900 selection:text-white flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <CartDrawer />
      
      {/* Minimal Footer */}
      <footer className="border-t border-neutral-100 bg-neutral-50 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-xl font-bold tracking-tighter mb-4">Poster Wall Art Pro</h3>
              <p className="text-neutral-500 text-sm max-w-xs">
                Premium wall art for the modern collector. Curated movie and music posters printed on museum-quality archival paper.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Shop</h4>
              <ul className="space-y-2 text-sm text-neutral-500">
                <li><a href="#" className="hover:text-neutral-900 transition-colors">Movies</a></li>
                <li><a href="#" className="hover:text-neutral-900 transition-colors">Music</a></li>
                <li><a href="#" className="hover:text-neutral-900 transition-colors">Abstract</a></li>
                <li><a href="#" className="hover:text-neutral-900 transition-colors">Bestsellers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Support</h4>
              <ul className="space-y-2 text-sm text-neutral-500">
                <li><a href="#" className="hover:text-neutral-900 transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-neutral-900 transition-colors">Shipping & Returns</a></li>
                <li><a href="#" className="hover:text-neutral-900 transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-neutral-900 transition-colors">Track Order</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-neutral-200 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-neutral-400">
            <p>Â© {new Date().getFullYear()} Poster Wall Art Pro. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-neutral-900 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-neutral-900 transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
