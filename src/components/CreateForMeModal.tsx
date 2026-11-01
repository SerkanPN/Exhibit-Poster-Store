import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Wand2, Loader2, Coins } from 'lucide-react';

interface CreateForMeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (prompt: string, style: string, size: string, frame: string) => void;
  isGenerating: boolean;
}

const STYLES = [
  "Minimalist", "Abstract", "Pop Art", "Bauhaus", "Surrealism", "Cyberpunk", "Botanical", "Typography"
];

const SIZES = ['12x18"', '18x24"', '24x36"'];
const FRAMES = [
  { id: 'unframed', label: 'Unframed', price: 0 },
  { id: 'black_frame', label: 'Black Frame', price: 45 },
  { id: 'wood_frame', label: 'Oak Frame', price: 55 },
];

export default function CreateForMeModal({ isOpen, onClose, onGenerate, isGenerating }: CreateForMeModalProps) {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0]);
  const [selectedSize, setSelectedSize] = useState(SIZES[2]);
  const [selectedFrame, setSelectedFrame] = useState(FRAMES[0].id);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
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
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-neutral-100"
        >
          <div className="flex items-center justify-between p-6 border-b border-neutral-100">
            <h2 className="text-2xl font-black text-neutral-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-yellow-500" />
              Create For Me
            </h2>
            <button 
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-bold text-neutral-900 mb-2">
                What do you want to see?
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A serene landscape with mountains at sunset, geometric shapes..."
                className="w-full h-32 p-4 bg-neutral-50 border border-neutral-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-neutral-900 mb-3">
                Art Style
              </label>
              <div className="flex flex-wrap gap-2">
                {STYLES.map(style => (
                  <button
                    key={style}
                    onClick={() => setSelectedStyle(style)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedStyle === style 
                        ? 'bg-neutral-900 text-white shadow-md' 
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-neutral-900 mb-3">
                  Size
                </label>
                <div className="flex flex-col gap-2">
                  {SIZES.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all text-left ${
                        selectedSize === size 
                          ? 'bg-neutral-900 text-white shadow-md' 
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-neutral-900 mb-3">
                  Frame
                </label>
                <div className="flex flex-col gap-2">
                  {FRAMES.map(frame => (
                    <button
                      key={frame.id}
                      onClick={() => setSelectedFrame(frame.id)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all text-left flex justify-between items-center ${
                        selectedFrame === frame.id 
                          ? 'bg-neutral-900 text-white shadow-md' 
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      <span>{frame.label}</span>
                      <span className="text-xs opacity-70">{frame.price > 0 ? `+$${frame.price}` : 'Included'}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
              <Coins className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-yellow-900">Cost: 1 Token</h4>
                <p className="text-xs text-yellow-700 mt-1">Generating this custom artwork will deduct 1 token from your balance.</p>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-neutral-100 bg-neutral-50 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-3 text-sm font-bold text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onGenerate(prompt, selectedStyle, selectedSize, selectedFrame)}
              disabled={!prompt.trim() || isGenerating}
              className="px-8 py-3 bg-neutral-900 text-white rounded-full font-bold hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" /> Generate Art
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
