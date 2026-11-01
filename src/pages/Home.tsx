import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Instagram, ShoppingBag } from 'lucide-react';
import { CATEGORIES, PRODUCTS, SOCIAL_FEED } from '../data/mockData';
import { ProductCard } from '../components/ProductCard';
import { RoomVisualizer } from '../components/RoomVisualizer';
import { motion } from 'motion/react';

export function Home() {
  return (
    <div className="flex flex-col w-full">
      {/* AI Room Visualizer Hero */}
      <RoomVisualizer />

      {/* Visual Category Navigation */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tighter text-neutral-900">Shop by Vibe</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CATEGORIES.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link to={`/category/${category.id}`} className="group block relative aspect-square overflow-hidden rounded-2xl bg-neutral-100">
                  <img
                    src={category.image}
                    alt={category.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <h3 className="text-2xl font-bold text-white tracking-tight">{category.title}</h3>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending & Social Proof */}
      <section className="py-24 bg-neutral-50 border-y border-neutral-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tighter text-neutral-900 mb-4">Trending Now</h2>
              <p className="text-neutral-500">The pieces everyone is talking about.</p>
            </div>
            <Link to="/category/bestsellers" className="hidden md:flex items-center text-sm font-medium text-neutral-900 hover:underline underline-offset-4">
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {PRODUCTS.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
          
          <div className="mt-12 text-center md:hidden">
            <Link to="/category/bestsellers" className="inline-flex items-center justify-center px-6 py-3 border border-neutral-200 rounded-full text-sm font-medium text-neutral-900 hover:bg-neutral-50 transition-colors">
              View All Bestsellers
            </Link>
          </div>
        </div>
      </section>

      {/* Instagram/TikTok Feed */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tighter text-neutral-900 mb-4">Everyday Exhibits</h2>
            <p className="text-neutral-500 max-w-2xl mx-auto">
              See how our community styles their spaces. Tag <span className="font-semibold text-neutral-900">@posterwallartpro</span> to be featured.
            </p>
            <a href="#" className="inline-flex items-center mt-6 text-sm font-medium text-neutral-900 hover:underline underline-offset-4">
              <Instagram className="mr-2 h-4 w-4" /> Follow us on Instagram
            </a>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {SOCIAL_FEED.map((image, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group relative aspect-square overflow-hidden bg-neutral-100 rounded-xl cursor-pointer"
              >
                <img
                  src={image}
                  alt={`Social feed ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                  <ShoppingBag className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 h-6 w-6" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
