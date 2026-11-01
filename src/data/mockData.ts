export interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  images: {
    unframed: string;
    black_frame: string;
    wood_frame: string;
    lifestyle: string;
  };
  rating: number;
  reviewsCount: number;
  scarcityText?: string;
  urgencyText?: string;
  description: string;
  tags: string[];
}

export const CATEGORIES = [
  { id: 'music', title: 'Music', image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop' },
  { id: 'movies', title: 'Movies', image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=800&auto=format&fit=crop' },
  { id: 'anime', title: 'Anime', image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop' },
  { id: 'vintage', title: 'Vintage', image: 'https://images.unsplash.com/photo-1506459225024-1428097a7e18?q=80&w=800&auto=format&fit=crop' },
  { id: 'botanical', title: 'Botanical', image: 'https://images.unsplash.com/photo-1459156212016-c812468e2115?q=80&w=800&auto=format&fit=crop' },
  { id: 'abstract', title: 'Abstract', image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?q=80&w=800&auto=format&fit=crop' },
  { id: 'minimalist', title: 'Minimalist', image: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?q=80&w=800&auto=format&fit=crop' },
  { id: 'street-art', title: 'Street Art', image: 'https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?q=80&w=800&auto=format&fit=crop' },
  { id: 'sports', title: 'Sports', image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=800&auto=format&fit=crop' },
  { id: 'gaming', title: 'Gaming', image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=800&auto=format&fit=crop' },
  { id: 'typography', title: 'Typography', image: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=800&auto=format&fit=crop' },
  { id: 'landscapes', title: 'Landscapes', image: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=800&auto=format&fit=crop' },
  { id: 'photography', title: 'Photography', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=800&auto=format&fit=crop' },
  { id: 'animals', title: 'Animals', image: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?q=80&w=800&auto=format&fit=crop' },
  { id: 'kids', title: 'Kids/Nursery', image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=800&auto=format&fit=crop' },
  { id: 'boho', title: 'Boho', image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=800&auto=format&fit=crop' },
  { id: 'scandinavian', title: 'Scandinavian', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=800&auto=format&fit=crop' },
  { id: 'pop-art', title: 'Pop Art', image: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?q=80&w=800&auto=format&fit=crop' },
  { id: 'fantasy', title: 'Fantasy', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop' },
  { id: 'sci-fi', title: 'Sci-Fi', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop' },
  { id: 'maps', title: 'Maps', image: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=800&auto=format&fit=crop' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    title: 'Interstellar - The Tesseract',
    category: 'movies',
    price: 45,
    images: {
      unframed: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop',
      black_frame: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop&blend=000000&blend-mode=multiply', // Simulated frame
      wood_frame: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop&blend=8B4513&blend-mode=multiply',
      lifestyle: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?q=80&w=1200&auto=format&fit=crop',
    },
    rating: 4.9,
    reviewsCount: 128,
    scarcityText: 'Only 3 left in 24x36"',
    urgencyText: "In 12 people's carts right now",
    description: 'A breathtaking visualization of the fifth dimension. Printed on museum-quality 200gsm matte paper using archival inks.',
    tags: ['Sci-Fi', 'Space', 'Nolan'],
  },
  {
    id: 'p2',
    title: 'Pulp Fiction - The Dance',
    category: 'movies',
    price: 40,
    images: {
      unframed: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=800&auto=format&fit=crop',
      black_frame: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=800&auto=format&fit=crop',
      wood_frame: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=800&auto=format&fit=crop',
      lifestyle: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
    },
    rating: 4.8,
    reviewsCount: 342,
    urgencyText: 'Trending this week',
    description: 'The iconic twist contest at Jack Rabbit Slims. Minimalist vector art style.',
    tags: ['Tarantino', '90s', 'Classic'],
  },
  {
    id: 'p3',
    title: 'Dark Side of the Moon - Prism',
    category: 'music',
    price: 55,
    images: {
      unframed: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=800&auto=format&fit=crop',
      black_frame: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=800&auto=format&fit=crop',
      wood_frame: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=800&auto=format&fit=crop',
      lifestyle: 'https://images.unsplash.com/photo-1593696140826-c58b021acf8b?q=80&w=1200&auto=format&fit=crop',
    },
    rating: 5.0,
    reviewsCount: 89,
    scarcityText: 'Limited Edition Print',
    description: "The legendary album cover reimagined. Perfect for any audiophile's listening room.",
    tags: ['Rock', '70s', 'Pink Floyd'],
  },
  {
    id: 'p4',
    title: 'Tokyo Nights - Cyberpunk',
    category: 'abstract',
    price: 50,
    images: {
      unframed: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=800&auto=format&fit=crop',
      black_frame: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=800&auto=format&fit=crop',
      wood_frame: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=800&auto=format&fit=crop',
      lifestyle: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?q=80&w=1200&auto=format&fit=crop',
    },
    rating: 4.7,
    reviewsCount: 56,
    description: 'Neon-soaked streets of Tokyo in a futuristic cyberpunk aesthetic.',
    tags: ['Neon', 'City', 'Japan'],
  }
];

export const SOCIAL_FEED = [
  'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1593696140826-c58b021acf8b?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1554995207-c18c203602cb?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1618220179428-22790b46a0eb?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=400&auto=format&fit=crop',
];
