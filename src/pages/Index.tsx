import { motion } from 'framer-motion';
import { ArrowRight, Star, Sparkles, Sun, Moon, Quote } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import PageTransition from '@/components/layout/PageTransition';
import { supabase } from '@/integrations/supabase/client';
import { ZODIAC_SIGNS } from '@/lib/astrology';
import VedicIcon from '@/assets/icons/vedic_astrology.png';
import KundliIcon from '@/assets/icons/kundli_making.png';
import TarotIcon from '@/assets/icons/tarot_reading.png';
import NumerologyIcon from '@/assets/icons/numerology.png';
import VastuIcon from '@/assets/icons/vastu_shastra.png';
import MuhurtaIcon from '@/assets/icons/muhurta.png';
import VerifiedIcon from '@/assets/icons/verified.png';
import SupportIcon from '@/assets/icons/support.png';
import PrivateIcon from '@/assets/icons/private.png';
import AffordableIcon from '@/assets/icons/affordable.png';

const SERVICES = [
  { title: 'Vedic Astrology', desc: 'Personalized Vedic chart reading and life predictions', icon: VedicIcon },
  { title: 'Kundli Making', desc: 'Detailed birth chart with planetary positions & dashas', icon: KundliIcon },
  { title: 'Tarot Reading', desc: 'Intuitive tarot card guidance for love, career & life', icon: TarotIcon },
  { title: 'Numerology', desc: 'Discover your life path through sacred numbers', icon: NumerologyIcon },
  { title: 'Vastu Shastra', desc: 'Harmonize your home & office with cosmic energy', icon: VastuIcon },
  { title: 'Muhurta', desc: 'Find auspicious timings for weddings, business & rituals', icon: MuhurtaIcon },
];

export default function Index() {
  const { data: featuredAstrologers = [] } = useQuery({
    queryKey: ['featured-astrologers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('astrologers')
        .select('*')
        .eq('is_featured', true)
        .eq('is_available', true)
        .order('rating', { ascending: false })
        .limit(3);
      if (error) throw error;
      return data;
    },
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['landing-reviews'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .gte('rating', 4)
        .order('created_at', { ascending: false })
        .limit(6);
      if (error) throw error;
      return data;
    },
  });

  return (
    <PageTransition>
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-sacred-gradient opacity-[0.03]" />
        <div className="absolute inset-0">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-secondary/30"
              style={{ left: `${10 + i * 7}%`, top: `${15 + (i % 3) * 25}%` }}
              animate={{ opacity: [0.2, 0.8, 0.2], scale: [1, 1.5, 1] }}
              transition={{ duration: 2 + i * 0.3, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-hindi text-2xl text-secondary mb-2"
          >
            ॐ ज्योतिष धाम ॐ
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.1]"
          >
            Jyotish Dham
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="font-display text-lg sm:text-xl text-secondary mt-3 tracking-widest uppercase"
          >
            Vedic Astrology & Spiritual Guidance
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="font-body text-muted-foreground text-lg mt-8 max-w-xl mx-auto leading-relaxed"
          >
            Connect with India's most trusted astrologers for personalized readings,
            kundli analysis, and divine guidance for every aspect of life.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/astrologers"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-secondary text-secondary-foreground font-body font-semibold text-sm tracking-wide hover:scale-[1.02] transition-transform shadow-sacred"
            >
              <Sparkles size={16} /> Consult Now <ArrowRight size={16} />
            </Link>
            <Link
              to="/horoscope"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-border text-foreground font-body font-medium text-sm tracking-wide hover:bg-muted transition-colors"
            >
              <Sun size={16} /> Daily Horoscope
            </Link>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* Zodiac Strip */}
      <section className="py-8 overflow-hidden border-y border-border/30">
        <div className="flex gap-8 animate-shimmer justify-center flex-wrap px-6">
          {ZODIAC_SIGNS.map((z) => (
            <Link
              key={z.name}
              to="/horoscope"
              className="flex flex-col items-center gap-1 group cursor-pointer"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{z.symbol}</span>
              <span className="font-body text-xs text-muted-foreground group-hover:text-secondary transition-colors">{z.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="font-hindi text-xl text-secondary mb-2">हमारी सेवाएं</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
              Our Services
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service, i) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group bg-card rounded-2xl p-8 shadow-sacred hover:shadow-sacred-lg transition-all duration-300 border border-border/50 hover:border-secondary/30"
              >
                <div className="w-16 h-16 mb-4 flex items-center justify-center rounded-2xl bg-secondary/5 p-3 group-hover:scale-110 transition-transform duration-300">
                  <img src={service.icon} alt={service.title} className="w-full h-full object-contain" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground mb-2">{service.title}</h3>
                <p className="font-body text-sm text-muted-foreground">{service.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Astrologers */}
      {featuredAstrologers.length > 0 && (
        <section className="py-20 px-6 bg-primary/[0.03]">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <p className="font-hindi text-xl text-secondary mb-2">हमारे विशेषज्ञ</p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
                Top Astrologers
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredAstrologers.map((astro: any, i: number) => (
                <motion.div
                  key={astro.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className="bg-card rounded-2xl overflow-hidden border border-border/50 shadow-sacred hover:shadow-sacred-lg transition-all"
                >
                  <div className="h-48 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                    {astro.image_url ? (
                      <img src={astro.image_url} alt={astro.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-6xl">🔮</span>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-lg font-semibold text-foreground">{astro.name}</h3>
                    <p className="font-body text-xs text-muted-foreground mt-1">
                      {astro.experience_years} yrs experience • {(astro.specializations || []).slice(0, 2).join(', ')}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <Star size={14} className="text-accent fill-accent" />
                      <span className="font-body text-sm font-semibold">{astro.rating}</span>
                      <span className="text-muted-foreground text-xs">({astro.total_consultations} consultations)</span>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <span className="font-display text-lg font-bold text-gradient-saffron">₹{astro.price_per_minute}/min</span>
                      <Link
                        to={`/book/${astro.id}`}
                        className="px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-xs font-body font-semibold hover:scale-[1.02] transition-transform"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link
                to="/astrologers"
                className="inline-flex items-center gap-2 text-secondary font-body font-semibold hover:underline"
              >
                View All Astrologers <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <p className="font-hindi text-xl text-secondary mb-2">अनुभव</p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
                What Devotees Say
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((review: any, i: number) => (
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-card rounded-2xl border border-border/50 p-6 shadow-sacred"
                >
                  <Quote size={20} className="text-secondary/30 mb-3" />
                  <div className="flex gap-0.5 mb-3">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={14} className={s <= review.rating ? 'text-accent fill-accent' : 'text-muted-foreground/20'} />
                    ))}
                  </div>
                  {review.comment && (
                    <p className="font-body text-sm text-foreground/80 mb-4 line-clamp-3">"{review.comment}"</p>
                  )}
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center">
                      <span className="font-display text-xs font-bold text-secondary">
                        {(review.customer_name || 'D')[0].toUpperCase()}
                      </span>
                    </div>
                    <p className="font-body text-sm font-semibold text-foreground">
                      {review.customer_name || 'Devotee'}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-20 px-6 bg-primary/[0.03]">
        <div className="max-w-6xl mx-auto text-center">
          <p className="font-hindi text-xl text-secondary mb-2">विश्वास का आधार</p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-12">
            Why Jyotish Dham
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: VerifiedIcon, label: 'Verified Pandits' },
              { icon: SupportIcon, label: '24/7 Support' },
              { icon: PrivateIcon, label: '100% Private' },
              { icon: AffordableIcon, label: 'Affordable' },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="aspect-square rounded-2xl bg-card border border-border/50 shadow-sacred flex flex-col items-center justify-center p-6 gap-3 group hover:border-secondary/30 transition-colors"
              >
                <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-secondary/5 p-2 transition-transform group-hover:scale-110">
                  <img src={item.icon} alt={item.label} className="w-full h-full object-contain" />
                </div>
                <p className="font-display text-sm font-semibold text-foreground text-center">{item.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-secondary" />
            <span className="font-display text-lg font-bold">Jyotish Dham</span>
          </div>
          <p className="font-body text-sm text-muted-foreground">
            © {new Date().getFullYear()} Jyotish Dham. 🙏 Serving with Divine Guidance
          </p>
        </div>
      </footer>
    </PageTransition>
  );
}
