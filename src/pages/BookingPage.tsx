import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Clock, Calendar, User, Phone, Mail, MapPin } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import PageTransition from '@/components/layout/PageTransition';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { generateBookingId, generateUPIString } from '@/lib/whatsapp';
import { CONSULTATION_MODES, SPECIALIZATION_LABELS } from '@/lib/astrology';

export default function BookingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [step, setStep] = useState<'form' | 'payment' | 'success'>('form');
  const [bookingId] = useState(generateBookingId);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '', phone: '', email: '',
    date: '', time: '', duration: 30,
    mode: 'call' as 'chat' | 'call' | 'video',
    birthDate: '', birthTime: '', birthPlace: '',
    notes: '',
  });

  const { data: astrologer } = useQuery({
    queryKey: ['astrologer', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('astrologers')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const amount = astrologer ? astrologer.price_per_minute * form.duration : 0;

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.date || !form.time) {
      toast({ variant: 'destructive', title: 'Please fill all required fields' });
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      toast({ variant: 'destructive', title: 'Enter a valid 10-digit mobile number' });
      return;
    }
    setSubmitting(true);

    const { error } = await supabase.from('bookings').insert({
      booking_id: bookingId,
      astrologer_id: id!,
      customer_name: form.name,
      customer_phone: form.phone,
      customer_email: form.email || null,
      consultation_mode: form.mode as any,
      booking_date: form.date,
      booking_time: form.time,
      duration_minutes: form.duration,
      amount,
      birth_date: form.birthDate || null,
      birth_time: form.birthTime || null,
      birth_place: form.birthPlace || null,
      notes: form.notes || null,
    });

    setSubmitting(false);
    if (error) {
      toast({ variant: 'destructive', title: 'Booking failed', description: error.message });
    } else {
      setStep('payment');
    }
  };

  const handlePaymentDone = () => {
    navigate('/booking-success', { state: { bookingId, amount, astrologerName: astrologer?.name } });
  };

  if (!astrologer) {
    return (
      <PageTransition>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <span className="text-6xl block mb-4">🔮</span>
            <p className="font-body text-muted-foreground">Loading astrologer...</p>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => step === 'payment' ? setStep('form') : navigate(-1)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground font-body text-sm mb-8 transition-colors"
          >
            <ArrowLeft size={16} /> Back
          </button>

          {/* Astrologer Info Card */}
          <div className="bg-card rounded-2xl border border-border/50 p-6 mb-8 shadow-sacred flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
              {astrologer.image_url ? (
                <img src={astrologer.image_url} alt={astrologer.name} className="w-full h-full object-cover rounded-full" />
              ) : (
                <span className="text-4xl">🔮</span>
              )}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-foreground">{astrologer.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Star size={14} className="text-accent fill-accent" />
                <span className="font-body text-sm">{astrologer.rating}</span>
                <span className="text-muted-foreground text-xs">• {astrologer.experience_years} yrs exp</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {(astrologer.specializations || []).map((s: string) => (
                  <span key={s} className="px-2 py-0.5 rounded-full bg-secondary/10 text-secondary text-xs font-body">
                    {SPECIALIZATION_LABELS[s] || s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {step === 'form' ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <h1 className="font-display text-3xl font-bold text-foreground">Book Consultation</h1>

              {/* Personal Details */}
              <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sacred space-y-4">
                <h3 className="font-display text-lg font-semibold">Your Details</h3>
                <div>
                  <label className="font-body text-sm font-medium text-foreground mb-1.5 block">Full Name *</label>
                  <div className="relative">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Enter your name" className="w-full pl-11 pr-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30" />
                  </div>
                </div>
                <div>
                  <label className="font-body text-sm font-medium text-foreground mb-1.5 block">WhatsApp Number *</label>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-3 rounded-xl bg-muted border border-border font-body text-sm text-muted-foreground">+91</span>
                    <div className="relative flex-1">
                      <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="tel" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                        placeholder="10-digit number" className="w-full pl-11 pr-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30" />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="font-body text-sm font-medium text-foreground mb-1.5 block">Email (optional)</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="your@email.com" className="w-full pl-11 pr-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30" />
                  </div>
                </div>
              </div>

              {/* Consultation Details */}
              <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sacred space-y-4">
                <h3 className="font-display text-lg font-semibold">Consultation Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-body text-sm font-medium text-foreground mb-1.5 block">Date *</label>
                    <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30" />
                  </div>
                  <div>
                    <label className="font-body text-sm font-medium text-foreground mb-1.5 block">Time *</label>
                    <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30" />
                  </div>
                </div>
                <div>
                  <label className="font-body text-sm font-medium text-foreground mb-1.5 block">Duration</label>
                  <div className="flex gap-2">
                    {[15, 30, 45, 60].map((d) => (
                      <button key={d} onClick={() => setForm({ ...form, duration: d })}
                        className={`flex-1 py-2.5 rounded-xl font-body text-sm font-medium transition-all ${
                          form.duration === d ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
                        }`}>
                        {d} min
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="font-body text-sm font-medium text-foreground mb-1.5 block">Mode</label>
                  <div className="flex gap-2">
                    {CONSULTATION_MODES.map((m) => (
                      <button key={m.value} onClick={() => setForm({ ...form, mode: m.value as any })}
                        className={`flex-1 py-2.5 rounded-xl font-body text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                          form.mode === m.value ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
                        }`}>
                        {m.icon} {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Birth Details */}
              <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sacred space-y-4">
                <h3 className="font-display text-lg font-semibold">Birth Details (for Kundli)</h3>
                <p className="font-body text-xs text-muted-foreground -mt-2">Optional — helps astrologer prepare your chart</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-body text-sm font-medium text-foreground mb-1.5 block">Birth Date</label>
                    <input type="date" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30" />
                  </div>
                  <div>
                    <label className="font-body text-sm font-medium text-foreground mb-1.5 block">Birth Time</label>
                    <input type="time" value={form.birthTime} onChange={(e) => setForm({ ...form, birthTime: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30" />
                  </div>
                </div>
                <div>
                  <label className="font-body text-sm font-medium text-foreground mb-1.5 block">Birth Place</label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input type="text" value={form.birthPlace} onChange={(e) => setForm({ ...form, birthPlace: e.target.value })}
                      placeholder="City, State" className="w-full pl-11 pr-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30" />
                  </div>
                </div>
                <div>
                  <label className="font-body text-sm font-medium text-foreground mb-1.5 block">Additional Notes</label>
                  <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Any specific questions or concerns..."
                    rows={3} className="w-full px-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30 resize-none" />
                </div>
              </div>

              {/* Amount Summary */}
              <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sacred">
                <div className="flex justify-between font-body text-sm">
                  <span className="text-muted-foreground">₹{astrologer.price_per_minute}/min × {form.duration} min</span>
                  <span className="font-semibold">₹{amount.toFixed(0)}</span>
                </div>
                <div className="flex justify-between font-display text-xl font-bold mt-3 pt-3 border-t border-border">
                  <span>Total</span>
                  <span className="text-gradient-saffron">₹{amount.toFixed(0)}</span>
                </div>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!form.name || !form.phone || !form.date || !form.time || submitting}
                className="w-full h-12 rounded-xl bg-secondary text-secondary-foreground font-body font-semibold"
              >
                {submitting ? 'Booking...' : `Book & Pay ₹${amount.toFixed(0)}`}
              </Button>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
              <p className="font-hindi text-xl text-secondary mb-1">भुगतान करें</p>
              <h1 className="font-display text-3xl font-bold text-foreground mb-2">{bookingId}</h1>
              <p className="font-body text-muted-foreground mb-8">Scan to pay via UPI</p>

              <div className="inline-block p-6 bg-card rounded-3xl border border-border shadow-sacred-lg animate-pulse-soft">
                <QRCodeSVG
                  value={generateUPIString(amount, bookingId)}
                  size={220}
                  bgColor="transparent"
                  fgColor="hsl(0, 65%, 22%)"
                  level="H"
                />
              </div>

              <div className="mt-8">
                <p className="font-display text-3xl font-bold text-gradient-saffron mb-2">₹{amount.toFixed(0)}</p>
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Clock size={14} />
                  <span className="font-body text-sm">Pay within 15 minutes</span>
                </div>
              </div>

              <Button onClick={handlePaymentDone} className="mt-8 w-full h-12 rounded-xl bg-secondary text-secondary-foreground font-body font-semibold">
                I've Paid — Confirm Booking
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
