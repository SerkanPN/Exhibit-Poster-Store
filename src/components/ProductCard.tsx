import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../data/mockData';
import { Star } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-neutral-100 mb-4">
        <img
          src={product.images.lifestyle}
          alt={product.title}
          className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        {/* Hover image (unframed) */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-white/10 backdrop-blur-[2px]">
          <img
            src={product.images.unframed}
            alt={`${product.title} unframed`}
            className="object-contain w-full h-full p-8 drop-shadow-2xl"
            loading="lazy"
          />
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.scarcityText && (
            <span className="inline-flex items-center rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-0.5 text-xs font-semibold text-neutral-900 shadow-sm">
              {product.scarcityText}
            </span>
          )}
          {product.urgencyText && (
            <span className="inline-flex items-center rounded-full bg-red-500/90 backdrop-blur-sm px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
              {product.urgencyText}
            </span>
          )}
        </div>
      </div>

      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-sm font-medium text-neutral-900 group-hover:underline underline-offset-4 decoration-neutral-300">
            {product.title}
          </h3>
          <p className="mt-1 text-sm text-neutral-500 capitalize">{product.category}</p>
        </div>
        <p className="text-sm font-semibold text-neutral-900">${product.price}</p>
      </div>
      
      <div className="mt-2 flex items-center gap-1">
        <div className="flex text-neutral-900">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'fill-current' : 'text-neutral-300'}`} />
          ))}
        </div>
        <span className="text-xs text-neutral-500">({product.reviewsCount})</span>
      </div>
    </Link>
  );
}
