import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Star, Phone, MessageSquare, Video, Filter } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import PageTransition from '@/components/layout/PageTransition';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { SPECIALIZATION_LABELS } from '@/lib/astrology';

const SPECIALIZATIONS = ['all', 'vedic', 'numerology', 'tarot', 'palmistry', 'vastu', 'kundli', 'prashna', 'muhurta'] as const;

interface Astrologer {
  id: string;
  name: string;
  specializations: string[];
  experience_years: number;
  rating: number;
  total_reviews: number;
  price_per_minute: number;
  image_url: string | null;
  bio: string | null;
  languages: string[];
  is_available: boolean;
  is_featured: boolean;
  total_consultations: number;
}

function AstrologerCard({ astro }: { astro: Astrologer }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl overflow-hidden border border-border/50 shadow-sacred hover:shadow-sacred-lg transition-all duration-300"
    >
      <div className="relative h-52 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center overflow-hidden">
        {astro.image_url ? (
          <img src={astro.image_url} alt={astro.name} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <span className="text-7xl">🔮</span>
        )}
        {astro.is_featured && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-body font-semibold">
            ⭐ Featured
          </span>
        )}
        <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-body font-semibold ${
          astro.is_available ? 'bg-success/90 text-success-foreground' : 'bg-muted text-muted-foreground'
        }`}>
          {astro.is_available ? '🟢 Online' : '⚪ Offline'}
        </span>
      </div>

      <div className="p-5">
        <h3 className="font-display text-lg font-semibold text-foreground">{astro.name}</h3>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {(astro.specializations || []).map((s: string) => (
            <span key={s} className="px-2 py-0.5 rounded-full bg-secondary/10 text-secondary text-xs font-body">
              {SPECIALIZATION_LABELS[s] || s}
            </span>
          ))}
        </div>
        <p className="font-body text-xs text-muted-foreground mt-2 line-clamp-2">{astro.bio}</p>

        <div className="flex items-center gap-4 mt-3 text-xs font-body text-muted-foreground">
          <span>{astro.experience_years} yrs exp</span>
          <span>•</span>
          <div className="flex items-center gap-1">
            <Star size={12} className="text-accent fill-accent" />
            <span className="font-semibold text-foreground">{astro.rating}</span>
          </div>
          <span>•</span>
          <span>{astro.languages?.join(', ')}</span>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/30">
          <span className="font-display text-lg font-bold text-gradient-saffron">₹{astro.price_per_minute}/min</span>
          <Link
            to={`/book/${astro.id}`}
            className={`px-5 py-2.5 rounded-full text-sm font-body font-semibold transition-all ${
              astro.is_available
                ? 'bg-secondary text-secondary-foreground hover:scale-[1.02]'
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
            onClick={(e) => !astro.is_available && e.preventDefault()}
          >
            {astro.is_available ? 'Book Now' : 'Unavailable'}
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

function AstrologerSkeleton() {
  return (
    <div className="bg-card rounded-2xl overflow-hidden border border-border/50">
      <Skeleton className="h-52 w-full" />
      <div className="p-5 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex justify-between items-center pt-2">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export default function AstrologersPage() {
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'price' | 'experience'>('rating');

  const { data: astrologers = [], isLoading } = useQuery({
    queryKey: ['astrologers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('astrologers')
        .select('*')
        .order('is_featured', { ascending: false })
        .order('rating', { ascending: false });
      if (error) throw error;
      return data as Astrologer[];
    },
  });

  const filtered = useMemo(() => {
    let result = astrologers.filter((a) => {
      const matchFilter = filter === 'all' || (a.specializations || []).includes(filter);
      const matchSearch = !search ||
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        (a.bio || '').toLowerCase().includes(search.toLowerCase());
      return matchFilter && matchSearch;
    });

    result.sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price') return a.price_per_minute - b.price_per_minute;
      return b.experience_years - a.experience_years;
    });

    return result;
  }, [filter, search, astrologers, sortBy]);

  return (
    <PageTransition>
      <div className="pt-24 pb-20 px-6 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="font-hindi text-xl text-secondary mb-2">ज्योतिषी</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
              Our Astrologers
            </h1>
            <p className="font-body text-muted-foreground mt-3 max-w-lg mx-auto">
              Connect with verified, experienced astrologers for personalized consultations
            </p>
          </div>

          {/* Search & Sort */}
          <div className="max-w-md mx-auto mb-8">
            <div className="relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search astrologers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-full bg-card border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-secondary/30 transition-shadow"
              />
            </div>
          </div>

          {/* Sort Tabs */}
          <div className="flex justify-center gap-2 mb-4">
            {(['rating', 'price', 'experience'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`px-4 py-1.5 rounded-full font-body text-xs font-medium transition-all ${
                  sortBy === s ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                Sort by {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-8 scrollbar-hide justify-center flex-wrap">
            {SPECIALIZATIONS.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`flex-shrink-0 px-5 py-2.5 rounded-full font-body text-sm font-medium transition-all duration-200 ${
                  filter === cat
                    ? 'bg-primary text-primary-foreground shadow-sacred'
                    : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:border-secondary/30'
                }`}
              >
                {cat === 'all' ? 'All' : SPECIALIZATION_LABELS[cat]}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <AstrologerSkeleton key={i} />)}
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((astro) => <AstrologerCard key={astro.id} astro={astro} />)}
            </motion.div>
          )}

          {!isLoading && filtered.length === 0 && (
            <div className="text-center py-20">
              <span className="text-6xl mb-4 block">🔮</span>
              <p className="font-body text-muted-foreground">
                No astrologers found. Try a different filter or search.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
