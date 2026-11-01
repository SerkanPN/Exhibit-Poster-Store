import React, { useState, useRef } from 'react';
import { Upload, Loader2, Sparkles, Image as ImageIcon, Maximize, ShoppingBag } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { PRODUCTS, Product } from '../data/mockData';
import { motion, AnimatePresence } from 'motion/react';
import CreateForMeModal from './CreateForMeModal';
import TokenPurchaseModal from './TokenPurchaseModal';
import { useCart } from '../context/CartContext';
import { useTokens } from '../context/TokenContext';

const SIZES = ['12x18"', '18x24"', '24x36"'];
const SIZE_PRICES: Record<string, number> = {
  '12x18"': 0,
  '18x24"': 15,
  '24x36"': 30,
};
const FRAMES = [
  { id: 'unframed', label: 'Unframed', price: 0 },
  { id: 'black_frame', label: 'Black Frame', price: 45 },
  { id: 'wood_frame', label: 'Oak Frame', price: 55 },
];

interface Recommendation {
  id: string;
  size: string;
  reason: string;
  box: [number, number, number, number]; // ymin, xmin, ymax, xmax (0-1000)
  isCustom?: boolean;
  customPrompt?: string;
  customImageUrl?: string;
  title?: string;
}

export function RoomVisualizer() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isGeneratingCustom, setIsGeneratingCustom] = useState(false);
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>(SIZES[2]);
  const [selectedFrame, setSelectedFrame] = useState<string>(FRAMES[0].id);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const constraintsRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();
  const { tokens, useToken, addTokens } = useTokens();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImage(base64String);
      analyzeRoom(base64String);
    };
    reader.readAsDataURL(file);
  };

  const analyzeRoom = async (base64Image: string) => {
    setIsAnalyzing(true);
    setError(null);
    setRecommendations([]);

    try {
      // Initialize Gemini API
      // @ts-ignore
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY });
      
      // Prepare catalog for prompt
      const catalog = PRODUCTS.map(p => ({ id: p.id, title: p.title, category: p.category, tags: p.tags }));
      
      const base64Data = base64Image.split(',')[1];
      const mimeType = base64Image.split(';')[0].split(':')[1];

      const prompt = `
        You are an expert interior designer and AI spatial analyst.
        Analyze this room image carefully. 
        1. Identify the interior design style, color palette, and lighting.
        2. Find a prominent, completely EMPTY wall space suitable for hanging a poster. The space MUST NOT overlap with windows, doors, furniture, lamps, or existing art.
        
        Here is our catalog of available posters:
        ${JSON.stringify(catalog)}
        
        Select the 2 best posters from the catalog that would match the room.
        THEN, invent 1 completely custom poster that would be the ABSOLUTE PERFECT fit for this specific room, which doesn't exist in the catalog.
        
        For each of the 3 recommendations, provide:
        1. The product 'id' (use "custom" for the invented one)
        2. A recommended 'size' (e.g., "18x24", "24x36", "30x40")
        3. A 'reason' explaining exactly why it fits the room's specific colors and style.
        4. A 'box' representing the bounding box [ymin, xmin, ymax, xmax] (normalized 0-1000) of where to place the poster on the EMPTY wall. 
           CRITICAL: The box MUST be on a flat wall surface. Do NOT place it over a window, door, or furniture. 
           The box should have a portrait aspect ratio (taller than it is wide) to match our posters.
           Use the EXACT SAME box coordinates for all 3 recommendations so they appear in the same spot.
        5. 'isCustom': true ONLY for the invented poster, false otherwise.
        6. 'customPrompt': If isCustom is true, write a highly detailed image generation prompt to create this perfect poster. Describe the art style, colors, subject matter, and mood. Leave empty if not custom.
        7. 'title': The title of the poster (invent a catchy title for the custom one, or use the catalog title).
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { data: base64Data, mimeType } },
              { text: prompt }
            ]
          }
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                size: { type: Type.STRING },
                reason: { type: Type.STRING },
                box: {
                  type: Type.ARRAY,
                  items: { type: Type.NUMBER },
                  description: "[ymin, xmin, ymax, xmax] normalized 0-1000"
                },
                isCustom: { type: Type.BOOLEAN },
                customPrompt: { type: Type.STRING },
                title: { type: Type.STRING }
              },
              required: ["id", "size", "reason", "box", "title"]
            }
          }
        }
      });

      const resultText = response.text;
      if (resultText) {
        const parsed = JSON.parse(resultText) as Recommendation[];
        const recs = parsed.slice(0, 3);
        
        // Generate custom image if needed
        const updatedRecs = await Promise.all(recs.map(async (rec) => {
          if (rec.isCustom && rec.customPrompt) {
            try {
              const imageResponse = await ai.models.generateContent({
                model: 'gemini-3.1-flash-image-preview',
                contents: rec.customPrompt,
                config: {
                  imageConfig: {
                    aspectRatio: "3:4",
                    imageSize: "1K"
                  }
                }
              });
              
              for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
                if (part.inlineData) {
                  rec.customImageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                  break;
                }
              }
            } catch (e) {
              console.error("Failed to generate custom image", e);
            }
          }
          return rec;
        }));

        setRecommendations(updatedRecs);
        setActiveIndex(0);
        
        // Initialize size based on first recommendation
        const firstRecSize = updatedRecs[0]?.size;
        const matchedSize = SIZES.find(s => s.includes(firstRecSize) || firstRecSize.includes(s.replace('"', '')));
        setSelectedSize(matchedSize || SIZES[2]);
        setSelectedFrame(FRAMES[0].id);
      }
    } catch (err) {
      console.error("Error analyzing room:", err);
      setError("Failed to analyze the room. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCreateCustom = async (prompt: string, style: string, size: string, frame: string) => {
    if (!image || recommendations.length === 0) return;
    
    if (!useToken()) {
      setIsCreateModalOpen(false);
      setIsTokenModalOpen(true);
      return;
    }

    setIsGeneratingCustom(true);
    try {
      // @ts-ignore
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY });
      
      const fullPrompt = `Create a high-quality poster artwork in a ${style} style. Subject: ${prompt}. It must be suitable for hanging on a wall as a premium art print.`;
      
      const imageResponse = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: fullPrompt,
        config: {
          imageConfig: {
            aspectRatio: "3:4",
            imageSize: "1K"
          }
        }
      });
      
      let newImageUrl = '';
      for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          newImageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }

      if (newImageUrl) {
        const baseBox = recommendations[0].box; // Use the same box as the first recommendation
        
        const newRec: Recommendation = {
          id: `custom-${Date.now()}`,
          size: size,
          reason: `Custom generated artwork based on your prompt: "${prompt}" in ${style} style.`,
          box: baseBox,
          isCustom: true,
          customPrompt: fullPrompt,
          customImageUrl: newImageUrl,
          title: "Your Custom Masterpiece"
        };

        setRecommendations(prev => [newRec, ...prev]);
        setActiveIndex(0);
        setSelectedSize(size);
        setSelectedFrame(frame);
        setIsCreateModalOpen(false);
      } else {
        throw new Error("Failed to generate image data.");
      }

    } catch (err) {
      console.error("Error generating custom art:", err);
      setError("Failed to generate custom artwork. Please try again.");
    } finally {
      setIsGeneratingCustom(false);
    }
  };

  const activeRec = recommendations[activeIndex];
  const activeIsCustom = activeRec?.isCustom;
  const activeProduct = activeIsCustom ? null : PRODUCTS.find(p => p.id === activeRec?.id);
  const activeImageUrl = activeIsCustom ? activeRec?.customImageUrl : activeProduct?.images.unframed;

  // Update selection when active index changes
  React.useEffect(() => {
    if (activeRec) {
      const recSize = activeRec.size;
      const matchedSize = SIZES.find(s => s.includes(recSize) || recSize.includes(s.replace('"', '')));
      setSelectedSize(matchedSize || SIZES[2]);
      setSelectedFrame(FRAMES[0].id);
    }
  }, [activeIndex, activeRec]);

  const handleBuyNow = (rec: Recommendation, product: Product | null | undefined, isCustom: boolean | undefined, imageUrl: string | undefined, title: string | undefined, price: string | undefined) => {
    if (isCustom && imageUrl && title && price) {
      const customProduct: Product = {
        id: rec.id,
        title: title,
        price: parseFloat(price),
        category: "Custom",
        images: {
          unframed: imageUrl,
          black_frame: imageUrl,
          wood_frame: imageUrl,
          lifestyle: imageUrl
        },
        description: rec.reason,
        tags: ["custom", "ai-generated"],
        rating: 5.0,
        reviewsCount: 1
      };
      addToCart(customProduct, selectedSize, selectedFrame);
    } else if (product) {
      const updatedProduct = { ...product, price: parseFloat(price || "0") };
      addToCart(updatedProduct, selectedSize, selectedFrame);
    }
  };

  return (
    <section className="relative w-full bg-white overflow-hidden min-h-[85vh] flex items-center py-20 border-b border-neutral-100">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black tracking-tighter text-neutral-900 mb-6 uppercase"
          >
            Experience Zone
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-neutral-500 max-w-2xl mx-auto font-light"
          >
            Upload a photo of your room. Our AI will analyze your aesthetic and perfectly place the top recommended posters on your wall.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Visualizer Area */}
          <div className="lg:col-span-8 bg-neutral-50 rounded-2xl border border-neutral-200 overflow-hidden relative min-h-[400px] md:min-h-[600px] flex items-center justify-center">
            {!image ? (
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 cursor-pointer hover:bg-neutral-100 transition-colors shadow-sm border border-neutral-100" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="w-8 h-8 text-neutral-900" />
                </div>
                <h3 className="text-xl font-bold text-neutral-900 mb-2">Upload Your Room Photo</h3>
                <p className="text-neutral-500 text-sm mb-6 max-w-sm mx-auto">
                  Take a straight-on photo of your empty wall in good lighting for the best results.
                </p>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-8 py-4 bg-neutral-900 text-white rounded-full font-bold hover:bg-neutral-800 transition-colors"
                >
                  Upload Photo
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            ) : (
              <div className="relative flex items-center justify-center bg-neutral-100 w-full h-full overflow-hidden">
                <div className="relative inline-block max-w-full max-h-full" ref={constraintsRef}>
                  <img src={image} alt="Your room" className="max-w-full max-h-[600px] object-contain block shadow-inner" draggable={false} />
                  
                  {/* Mockup Overlay */}
                  {activeRec && activeImageUrl && !isAnalyzing && (
                    <motion.div 
                      key={activeRec.id}
                      drag
                      dragConstraints={constraintsRef}
                      dragElastic={0}
                      dragMomentum={false}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ 
                        opacity: 1, 
                        scale: (() => {
                          const parseSize = (s: string) => {
                            const m = s.match(/(\d+)x(\d+)/);
                            return m ? parseInt(m[1]) * parseInt(m[2]) : 24 * 36;
                          };
                          const selArea = parseSize(selectedSize);
                          const recArea = parseSize(activeRec.size);
                          return Math.sqrt(selArea / recArea);
                        })()
                      }}
                      transition={{ type: "spring" }}
                      className="absolute flex items-center justify-center cursor-grab active:cursor-grabbing origin-center"
                      style={{
                        top: `${activeRec.box[0] / 10}%`,
                        left: `${activeRec.box[1] / 10}%`,
                        height: `${(activeRec.box[2] - activeRec.box[0]) / 10}%`,
                        width: `${(activeRec.box[3] - activeRec.box[1]) / 10}%`,
                      }}
                    >
                      <img 
                        src={activeImageUrl} 
                        alt="Mockup" 
                        draggable={false}
                        className={`max-w-full max-h-full object-contain ${
                          selectedFrame === 'black_frame' ? 'border-[6px] border-[#1a1a1a]' : 
                          selectedFrame === 'wood_frame' ? 'border-[6px] border-[#5c4033]' : 
                          'border-[2px] border-white/90'
                        }`}
                        style={{ 
                          boxShadow: '10px 20px 40px rgba(0,0,0,0.6)',
                          backgroundColor: selectedFrame === 'unframed' ? 'transparent' : '#fff'
                        }}
                      />
                    </motion.div>
                  )}
                </div>

                {isAnalyzing && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                    <Loader2 className="w-12 h-12 text-neutral-900 animate-spin mb-4" />
                    <p className="text-neutral-900 font-bold text-lg flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-yellow-500" /> AI is analyzing your space...
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar Recommendations */}
          <div className="lg:col-span-4 space-y-4">
            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-medium">
                {error}
              </div>
            )}

            {!image && !isAnalyzing && (
              <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-6 text-center h-full flex flex-col items-center justify-center min-h-[300px]">
                <ImageIcon className="w-12 h-12 text-neutral-300 mb-4" />
                <h3 className="text-neutral-900 font-bold mb-2">Waiting for your room</h3>
                <p className="text-neutral-500 text-sm">Upload a photo to see AI-powered recommendations tailored to your space.</p>
              </div>
            )}

            {isAnalyzing && (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 animate-pulse flex gap-4">
                    <div className="w-20 h-24 bg-neutral-200 rounded-lg shrink-0" />
                    <div className="flex-1 py-2">
                      <div className="h-4 bg-neutral-200 rounded w-3/4 mb-3" />
                      <div className="h-3 bg-neutral-200 rounded w-1/2 mb-2" />
                      <div className="h-3 bg-neutral-200 rounded w-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {recommendations.length > 0 && !isAnalyzing && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-neutral-900 font-bold text-lg flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-yellow-500" /> Top Matches
                  </h3>
                  <button 
                    onClick={() => {
                      if (tokens > 0) {
                        setIsCreateModalOpen(true);
                      } else {
                        setIsTokenModalOpen(true);
                      }
                    }}
                    className="text-xs font-bold bg-neutral-900 text-white px-3 py-1.5 rounded-full flex items-center gap-1 hover:bg-neutral-800 transition-colors"
                  >
                    <Sparkles className="w-3 h-3" /> Create For Me (1 Token)
                  </button>
                </div>
                <AnimatePresence>
                  {recommendations.map((rec, idx) => {
                    const isCustom = rec.isCustom;
                    const product = isCustom ? null : PRODUCTS.find(p => p.id === rec.id);
                    if (!isCustom && !product) return null;
                    
                    const imageUrl = isCustom ? rec.customImageUrl : product?.images.unframed;
                    const title = isCustom ? rec.title : product?.title;
                    
                    const basePrice = isCustom ? 89.00 : (product?.price || 45);
                    const framePrice = FRAMES.find(f => f.id === selectedFrame)?.price || 0;
                    const sizePrice = SIZE_PRICES[selectedSize] || 0;
                    const isActive = activeIndex === idx;
                    const finalPrice = isActive ? basePrice + framePrice + sizePrice : basePrice;

                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        onClick={() => setActiveIndex(idx)}
                        className={`p-4 rounded-xl border cursor-pointer transition-all ${
                          isActive 
                            ? 'bg-white border-neutral-900 shadow-xl ring-1 ring-neutral-900' 
                            : 'bg-white border-neutral-200 hover:border-neutral-300 hover:shadow-md'
                        }`}
                      >
                        <div className="flex gap-4">
                          {imageUrl ? (
                            <div className={`w-20 h-24 shrink-0 rounded-lg shadow-sm overflow-hidden ${
                              isActive && selectedFrame === 'black_frame' ? 'border-[4px] border-[#1a1a1a]' :
                              isActive && selectedFrame === 'wood_frame' ? 'border-[4px] border-[#5c4033]' :
                              'border border-neutral-100'
                            }`}>
                              <img 
                                src={imageUrl} 
                                alt={title} 
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-20 h-24 bg-neutral-100 rounded-lg shadow-sm border border-neutral-200 flex items-center justify-center">
                              <Loader2 className="w-6 h-6 text-neutral-400 animate-spin" />
                            </div>
                          )}
                          <div className="flex-1">
                            <h4 className="text-neutral-900 font-bold text-sm mb-1 leading-tight">
                              {title}
                              {isCustom && <span className="ml-2 text-[10px] bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded border border-yellow-200 uppercase tracking-wider font-bold">AI Generated</span>}
                            </h4>
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <span className="text-xs px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded-full flex items-center gap-1 font-medium">
                                <Maximize className="w-3 h-3" /> {isActive ? selectedSize : rec.size}
                              </span>
                              {isActive && selectedFrame !== 'unframed' && (
                                <span className="text-xs px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded-full flex items-center gap-1 font-medium">
                                  {FRAMES.find(f => f.id === selectedFrame)?.label}
                                </span>
                              )}
                              <span className="text-xs font-bold text-neutral-900">${finalPrice.toFixed(2)}</span>
                            </div>
                            <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                              {rec.reason}
                            </p>
                          </div>
                        </div>
                        {isActive && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-4 space-y-4 overflow-hidden"
                          >
                            {/* Size Selection */}
                            <div>
                              <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Size</label>
                              <div className="grid grid-cols-3 gap-2">
                                {SIZES.map(s => (
                                  <button
                                    key={s}
                                    onClick={(e) => { e.stopPropagation(); setSelectedSize(s); }}
                                    className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                                      selectedSize === s 
                                        ? 'border-neutral-900 bg-neutral-900 text-white' 
                                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                                    }`}
                                  >
                                    {s}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Frame Selection */}
                            <div>
                              <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Frame</label>
                              <div className="grid grid-cols-3 gap-2">
                                {FRAMES.map(f => (
                                  <button
                                    key={f.id}
                                    onClick={(e) => { e.stopPropagation(); setSelectedFrame(f.id); }}
                                    className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors flex flex-col items-center gap-1 ${
                                      selectedFrame === f.id 
                                        ? 'border-neutral-900 bg-neutral-50 text-neutral-900' 
                                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                                    }`}
                                  >
                                    <div className={`w-4 h-4 rounded-sm ${
                                      f.id === 'unframed' ? 'bg-neutral-200' : 
                                      f.id === 'black_frame' ? 'bg-neutral-900 border border-neutral-900' : 
                                      'bg-[#8b5a2b] border border-[#8b5a2b]'
                                    }`} />
                                    <span className="text-[10px]">{f.label}</span>
                                  </button>
                                ))}
                              </div>
                            </div>

                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleBuyNow(rec, product, isCustom, imageUrl, title, finalPrice.toString());
                              }}
                              className="w-full bg-neutral-900 text-white py-3 rounded-lg font-bold hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 text-sm shadow-md"
                            >
                              <ShoppingBag className="w-4 h-4" /> Buy Now - ${finalPrice.toFixed(2)}
                            </button>
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                
                <div className="pt-4">
                  <button 
                    onClick={() => {
                      setImage(null);
                      setRecommendations([]);
                    }}
                    className="w-full py-3 text-sm font-bold text-neutral-500 hover:text-neutral-900 transition-colors"
                  >
                    Try another room
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CreateForMeModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onGenerate={handleCreateCustom}
        isGenerating={isGeneratingCustom}
      />

      <TokenPurchaseModal 
        isOpen={isTokenModalOpen} 
        onClose={() => setIsTokenModalOpen(false)} 
        onPurchase={(amount) => {
          setTimeout(() => {
            addTokens(amount);
            alert(`Successfully purchased ${amount} tokens!`);
            setIsCreateModalOpen(true); // Re-open create modal after purchase
          }, 1000);
        }} 
      />
    </section>
  );
}
