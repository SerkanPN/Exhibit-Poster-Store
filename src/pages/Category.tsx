import React from 'react';
import { useParams } from 'react-router-dom';
import { PRODUCTS, CATEGORIES } from '../data/mockData';
import { ProductCard } from '../components/ProductCard';
import { motion } from 'motion/react';

export function Category() {
  const { id } = useParams<{ id: string }>();
  
  const category = CATEGORIES.find(c => c.id === id);
  const title = id === 'all' ? 'All Posters' : id === 'bestsellers' ? 'Bestsellers' : category?.title || 'Category';
  
  const products = id === 'all' || id === 'bestsellers' 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === id);

  return (
    <div className="bg-white min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-neutral-900 mb-4">{title}</h1>
          <p className="text-neutral-500 max-w-2xl mx-auto">
            Explore our curated collection of premium wall art. Printed on museum-quality archival paper.
          </p>
        </div>

        {/* Filters & Sort (Visual only for demo) */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 pb-4 border-b border-neutral-100 gap-4">
          <div className="flex gap-4 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto no-scrollbar">
            <button className="px-4 py-2 rounded-full border border-neutral-200 text-sm font-medium text-neutral-900 whitespace-nowrap hover:border-neutral-900 transition-colors">All Sizes</button>
            <button className="px-4 py-2 rounded-full border border-neutral-200 text-sm font-medium text-neutral-900 whitespace-nowrap hover:border-neutral-900 transition-colors">Color</button>
            <button className="px-4 py-2 rounded-full border border-neutral-200 text-sm font-medium text-neutral-900 whitespace-nowrap hover:border-neutral-900 transition-colors">Orientation</button>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-sm text-neutral-500">Sort by:</span>
            <select className="text-sm font-medium text-neutral-900 bg-transparent border-none outline-none cursor-pointer">
              <option>Featured</option>
              <option>Newest</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
            </select>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-24">
            <h3 className="text-xl font-medium text-neutral-900 mb-2">No products found</h3>
            <p className="text-neutral-500">Try adjusting your filters or browse all categories.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
