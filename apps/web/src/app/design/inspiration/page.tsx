'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useDesignStore } from '@/store/design';
import { api, authApi, getApiError } from '@/lib/api';
import type { DesignConfig } from '@/store/design';

// Curated inspiration catalog (in a real app these come from the DB / CDN)
interface InspirationItem {
  id: string;
  garmentType: string;
  primaryColor: string;
  embroideryStyle: string;
  fabricType: string;
  occasion: string;
  title: string;
  colorHex: string;
  accentHex: string;
  tags: string[];
}

const INSPIRATIONS: InspirationItem[] = [
  { id: '1', garmentType: 'Agbada', primaryColor: 'Royal Blue', embroideryStyle: 'Elaborate Aso-Oke weave', fabricType: 'Aso-Oke', occasion: 'Wedding', title: 'Royal Blue Agbada', colorHex: '#1A3A7A', accentHex: '#C9A84C', tags: ['wedding', 'royal', 'elaborate'] },
  { id: '2', garmentType: 'Kaftan', primaryColor: 'Ivory', embroideryStyle: 'Minimal geometric', fabricType: 'Swiss Voile', occasion: 'Work Event', title: 'Pearl Kaftan', colorHex: '#F5F0E8', accentHex: '#8B6914', tags: ['minimal', 'work', 'clean'] },
  { id: '3', garmentType: 'Senator', primaryColor: 'Burgundy', embroideryStyle: 'Neck & cuff embroidery', fabricType: 'Brocade', occasion: 'Festival', title: 'Crimson Senator', colorHex: '#6B1F2A', accentHex: '#E8C96A', tags: ['bold', 'festival', 'rich'] },
  { id: '4', garmentType: 'Dashiki', primaryColor: 'Terracotta', embroideryStyle: 'Chest medallion', fabricType: 'Ankara', occasion: 'Casual', title: 'Earth Dashiki', colorHex: '#8B4A2F', accentHex: '#C4A882', tags: ['casual', 'ankara', 'colourful'] },
  { id: '5', garmentType: 'Agbada', primaryColor: 'Forest Green', embroideryStyle: 'Dense full-front embroidery', fabricType: 'Lace', occasion: 'Wedding', title: 'Emerald Grand Agbada', colorHex: '#1A4A2A', accentHex: '#C9A84C', tags: ['wedding', 'grand', 'elaborate'] },
  { id: '6', garmentType: 'Kaftan', primaryColor: 'Navy', embroideryStyle: 'Minimal', fabricType: 'Swiss Voile', occasion: 'Religious', title: 'Midnight Kaftan', colorHex: '#0F1A40', accentHex: '#8B6914', tags: ['religious', 'minimal', 'navy'] },
  { id: '7', garmentType: 'Babariga', primaryColor: 'White', embroideryStyle: 'Elaborate full-chest', fabricType: 'Brocade', occasion: 'Wedding', title: 'White Babariga', colorHex: '#F5F0E8', accentHex: '#C9A84C', tags: ['wedding', 'white', 'traditional'] },
  { id: '8', garmentType: 'Senator', primaryColor: 'Grey', embroideryStyle: 'Minimal neck trim', fabricType: 'Imported', occasion: 'Work Event', title: 'Slate Senator', colorHex: '#444455', accentHex: '#888899', tags: ['work', 'modern', 'clean'] },
  { id: '9', garmentType: 'Jallabiya', primaryColor: 'Gold', embroideryStyle: 'Hem & sleeve patterns', fabricType: 'Lace', occasion: 'Festival', title: 'Golden Jallabiya', colorHex: '#8B6914', accentHex: '#E8C96A', tags: ['festival', 'gold', 'colourful'] },
  { id: '10', garmentType: 'Dashiki', primaryColor: 'Purple', embroideryStyle: 'Chest medallion', fabricType: 'Ankara', occasion: 'Casual', title: 'Purple Power Dashiki', colorHex: '#4B2D6B', accentHex: '#C9A84C', tags: ['casual', 'bold', 'ankara'] },
  { id: '11', garmentType: 'Agbada', primaryColor: 'Brown', embroideryStyle: 'Subtle neck embroidery', fabricType: 'Aso-Oke', occasion: 'Religious', title: 'Earth Agbada', colorHex: '#5C3620', accentHex: '#C4A882', tags: ['religious', 'earthy', 'aso-oke'] },
  { id: '12', garmentType: 'Kaftan', primaryColor: 'Red', embroideryStyle: 'Bold geometric', fabricType: 'Brocade', occasion: 'Festival', title: 'Crimson Kaftan', colorHex: '#8B1A1A', accentHex: '#E8C96A', tags: ['festival', 'bold', 'dramatic'] },
];

const GARMENT_FILTERS = ['All', 'Agbada', 'Kaftan', 'Senator', 'Dashiki', 'Babariga', 'Jallabiya'];
const OCCASION_FILTERS = ['All', 'Wedding', 'Festival', 'Work Event', 'Casual', 'Religious'];

function InspirationCard({ item, liked, onToggle }: { item: InspirationItem; liked: boolean; onToggle: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="relative rounded-2xl overflow-hidden group cursor-pointer"
      style={{ aspectRatio: item.id === '1' || item.id === '5' ? '2/3' : item.id === '7' ? '3/4' : '1/1' }}
    >
      {/* Simulated fabric swatch */}
      <div
        className="absolute inset-0 transition-transform duration-500 group-hover:scale-105"
        style={{
          background: `linear-gradient(135deg, ${item.colorHex} 0%, ${item.colorHex}dd 60%, ${item.accentHex}33 100%)`,
        }}
      >
        {/* Texture overlay */}
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, ${item.accentHex}40 0, ${item.accentHex}40 1px, transparent 0, transparent 50%)`,
            backgroundSize: '12px 12px',
          }}
        />
        {/* Embroidery hint */}
        <div className="absolute inset-x-0 top-1/3 flex justify-center">
          <div className="w-16 h-16 rounded-full border-2 opacity-30"
            style={{ borderColor: item.accentHex }} />
        </div>
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Info */}
      <div className="absolute bottom-0 inset-x-0 p-3 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
        <p className="text-ivory font-cinzel text-sm">{item.title}</p>
        <p className="text-ivory/50 text-xs mt-0.5">{item.occasion}</p>
      </div>

      {/* Like button */}
      <button
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        className="absolute top-3 right-3 w-8 h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-all"
        style={{ background: liked ? item.accentHex : 'rgba(10,10,15,0.6)' }}
      >
        <motion.svg
          viewBox="0 0 20 20"
          className="w-4 h-4"
          fill={liked ? '#0A0A0F' : 'none'}
          stroke={liked ? '#0A0A0F' : 'white'}
          strokeWidth="1.5"
          animate={liked ? { scale: [1, 1.3, 1] } : { scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <path d="M10 16.5S2 11 2 6.5a4 4 0 018-1.5 4 4 0 018 1.5C18 11 10 16.5 10 16.5z" strokeLinejoin="round" />
        </motion.svg>
      </button>

      {/* Garment type tag */}
      <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-obsidian/70 backdrop-blur-sm">
        <p className="text-ivory/70 text-[10px] font-cinzel tracking-wider">{item.garmentType}</p>
      </div>
    </motion.div>
  );
}

export default function InspirationPage() {
  const router = useRouter();
  const { updateConfig, setDesignSource, setGarment } = useDesignStore();

  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [garmentFilter, setGarmentFilter] = useState('All');
  const [occasionFilter, setOccasionFilter] = useState('All');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const toggleLike = useCallback((id: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const filtered = INSPIRATIONS.filter((item) => {
    if (garmentFilter !== 'All' && item.garmentType !== garmentFilter) return false;
    if (occasionFilter !== 'All' && item.occasion !== occasionFilter) return false;
    return true;
  });

  async function handleGenerate() {
    const likedItems = INSPIRATIONS.filter((i) => liked.has(i.id)).map((i) => ({
      garmentType: i.garmentType,
      primaryColor: i.primaryColor,
      embroideryStyle: i.embroideryStyle,
      fabricType: i.fabricType,
      occasion: i.occasion,
    }));

    setIsGenerating(true);
    setError('');

    try {
      const res = await api.post<{ data: { config: Partial<DesignConfig> } }>('/designs/ai/inspiration', {
        likedItems,
      });
      const config = res.data.data.config;
      updateConfig(config);
      setDesignSource('INSPIRATION');

      // Fetch garments and pick matching one
      const garmentsRes = await api.get<{ data: Array<{ id: string; name: string }> }>('/designs/garments');
      const match = garmentsRes.data.data.find(
        (g) => g.name.toLowerCase() === config.garmentType?.toLowerCase(),
      ) ?? garmentsRes.data.data[0];
      if (match) setGarment(match.id);

      router.push('/design/preview');
    } catch (err) {
      setError(getApiError(err));
      setIsGenerating(false);
    }
  }

  return (
    <div className="min-h-screen bg-obsidian pt-20 pb-32 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-3">Inspiration</p>
          <h1 className="font-cinzel text-4xl text-ivory mb-3">Find Your Style</h1>
          <p className="text-ivory/50 font-cormorant text-lg">
            Like the looks that speak to you. Our AI will create your unique design from your taste.
          </p>

          {liked.size > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-pure/10 border border-gold-pure/20"
            >
              <div className="w-2 h-2 rounded-full bg-gold-pure" />
              <span className="text-gold-pure text-sm">
                {liked.size} outfit{liked.size > 1 ? 's' : ''} liked
                {liked.size < 3 ? ` — like ${3 - liked.size} more to unlock` : ' — ready to generate!'}
              </span>
            </motion.div>
          )}
        </motion.div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          <div className="flex gap-2 flex-wrap">
            {GARMENT_FILTERS.map((f) => (
              <button key={f} onClick={() => setGarmentFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${garmentFilter === f ? 'bg-gold-pure text-obsidian' : 'bg-white/5 text-ivory/50 hover:bg-white/10'}`}>
                {f}
              </button>
            ))}
          </div>
          <div className="w-px bg-white/10 mx-1" />
          <div className="flex gap-2 flex-wrap">
            {OCCASION_FILTERS.map((f) => (
              <button key={f} onClick={() => setOccasionFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${occasionFilter === f ? 'bg-gold-pure text-obsidian' : 'bg-white/5 text-ivory/50 hover:bg-white/10'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Masonry grid */}
        <motion.div
          layout
          className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4"
        >
          <AnimatePresence>
            {filtered.map((item) => (
              <div key={item.id} className="break-inside-avoid mb-4">
                <InspirationCard
                  item={item}
                  liked={liked.has(item.id)}
                  onToggle={() => toggleLike(item.id)}
                />
              </div>
            ))}
          </AnimatePresence>
        </motion.div>

        {error && (
          <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
            {error}
          </div>
        )}
      </div>

      {/* Floating CTA */}
      <AnimatePresence>
        {liked.size >= 3 && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-8 inset-x-0 flex justify-center px-4 z-30"
          >
            <motion.button
              onClick={handleGenerate}
              disabled={isGenerating}
              animate={{ boxShadow: ['0 0 0 0 rgba(201,168,76,0)', '0 0 30px 8px rgba(201,168,76,0.25)', '0 0 0 0 rgba(201,168,76,0)'] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="px-8 py-4 bg-gold-pure text-obsidian font-cinzel text-sm tracking-widest uppercase rounded-2xl disabled:opacity-60 shadow-2xl"
            >
              {isGenerating ? 'Generating your design…' : `Generate My Design from ${liked.size} Looks →`}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
