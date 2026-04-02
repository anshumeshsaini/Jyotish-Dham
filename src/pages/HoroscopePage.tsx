import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Star, Sun, Moon, Sparkles } from 'lucide-react';
import PageTransition from '@/components/layout/PageTransition';
import { supabase } from '@/integrations/supabase/client';
import { ZODIAC_SIGNS, getZodiacByDate } from '@/lib/astrology';
import { Skeleton } from '@/components/ui/skeleton';

export default function HoroscopePage() {
  const [selectedSign, setSelectedSign] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];

  const { data: horoscopes = [], isLoading } = useQuery({
    queryKey: ['horoscopes', today],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('horoscopes')
        .select('*')
        .eq('date', today)
        .order('zodiac_sign');
      if (error) throw error;
      return data;
    },
  });

  const selectedHoroscope = horoscopes.find((h: any) => h.zodiac_sign === selectedSign);
  const selectedZodiac = ZODIAC_SIGNS.find((z) => z.name === selectedSign);

  return (
    <PageTransition>
      <div className="pt-24 pb-20 px-6 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="font-hindi text-xl text-secondary mb-2">आज का राशिफल</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
              Daily Horoscope
            </h1>
            <p className="font-body text-muted-foreground mt-3">
              Select your zodiac sign to read today's prediction
            </p>
          </div>

          {/* Zodiac Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 mb-12">
            {ZODIAC_SIGNS.map((zodiac, i) => (
              <motion.button
                key={zodiac.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedSign(zodiac.name)}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-200 ${
                  selectedSign === zodiac.name
                    ? 'bg-secondary text-secondary-foreground border-secondary shadow-sacred-lg scale-105'
                    : 'bg-card border-border/50 hover:border-secondary/30 hover:shadow-sacred'
                }`}
              >
                <span className="text-3xl">{zodiac.symbol}</span>
                <span className="font-display text-xs font-semibold">{zodiac.name}</span>
                <span className="font-hindi text-xs opacity-75">{zodiac.hindi}</span>
              </motion.button>
            ))}
          </div>

          {/* Selected Horoscope */}
          {selectedSign && (
            <motion.div
              key={selectedSign}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-3xl border border-border/50 p-8 shadow-sacred-lg"
            >
              <div className="text-center mb-6">
                <span className="text-5xl block mb-3">{selectedZodiac?.symbol}</span>
                <h2 className="font-display text-2xl font-bold text-foreground">{selectedSign}</h2>
                <p className="font-hindi text-lg text-secondary">{selectedZodiac?.hindi}</p>
                <p className="font-body text-xs text-muted-foreground mt-1">
                  {selectedZodiac?.dates} • {selectedZodiac?.element} Sign
                </p>
              </div>

              {selectedHoroscope ? (
                <div className="space-y-6">
                  <p className="font-body text-foreground/90 leading-relaxed text-center max-w-xl mx-auto">
                    {selectedHoroscope.prediction}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {selectedHoroscope.lucky_number && (
                      <div className="bg-background rounded-xl p-4 text-center">
                        <p className="font-body text-xs text-muted-foreground mb-1">Lucky Number</p>
                        <p className="font-display text-2xl font-bold text-secondary">{selectedHoroscope.lucky_number}</p>
                      </div>
                    )}
                    {selectedHoroscope.lucky_color && (
                      <div className="bg-background rounded-xl p-4 text-center">
                        <p className="font-body text-xs text-muted-foreground mb-1">Lucky Color</p>
                        <p className="font-display text-lg font-bold text-foreground">{selectedHoroscope.lucky_color}</p>
                      </div>
                    )}
                    {selectedHoroscope.compatibility && (
                      <div className="bg-background rounded-xl p-4 text-center">
                        <p className="font-body text-xs text-muted-foreground mb-1">Best Match</p>
                        <p className="font-display text-lg font-bold text-foreground">{selectedHoroscope.compatibility}</p>
                      </div>
                    )}
                    {selectedHoroscope.mood && (
                      <div className="bg-background rounded-xl p-4 text-center">
                        <p className="font-body text-xs text-muted-foreground mb-1">Mood</p>
                        <p className="font-display text-lg font-bold text-foreground">{selectedHoroscope.mood}</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Sparkles size={32} className="text-muted-foreground/30 mx-auto mb-3" />
                  <p className="font-body text-muted-foreground">
                    Today's horoscope for {selectedSign} hasn't been published yet. Check back soon!
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* Kundli CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 bg-sacred-gradient rounded-3xl p-8 text-center text-primary-foreground"
          >
            <span className="text-5xl block mb-4">📜</span>
            <h3 className="font-display text-2xl font-bold mb-2">Get Your Detailed Kundli</h3>
            <p className="font-body text-primary-foreground/80 mb-6 max-w-md mx-auto">
              Get a comprehensive birth chart analysis with planetary positions, dashas, and personalized predictions from our expert astrologers.
            </p>
            <a
              href="/astrologers"
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-secondary text-secondary-foreground font-body font-semibold text-sm hover:scale-[1.02] transition-transform"
            >
              <Sparkles size={16} /> Book Kundli Consultation
            </a>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
}
