import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Package, DollarSign, TrendingUp, Clock, ChevronDown, ChevronUp,
  CheckCircle, XCircle, Search, LogOut, Send, Star, Trash2, Plus,
  ToggleLeft, ToggleRight, Users, Calendar, Sparkles,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import PageTransition from '@/components/layout/PageTransition';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { SPECIALIZATION_LABELS } from '@/lib/astrology';

const BOOKING_STATUS_COLORS: Record<string, string> = {
  pending: 'border-l-yellow-500 bg-yellow-50',
  confirmed: 'border-l-blue-500 bg-blue-50',
  in_progress: 'border-l-purple-500 bg-purple-50',
  completed: 'border-l-emerald-500 bg-emerald-50',
  cancelled: 'border-l-red-500 bg-red-50',
};

const PAYMENT_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  verified: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
};

const BOOKING_STATUSES = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'] as const;
const PAYMENT_STATUSES = ['pending', 'verified', 'rejected'] as const;

function generateBillMessage(booking: any, astrologerName: string): string {
  return [
    `🕉️ *JYOTISH DHAM — Consultation Bill*`,
    ``,
    `📋 Booking: *${booking.booking_id}*`,
    `🔮 Astrologer: ${astrologerName}`,
    `📅 ${booking.booking_date} at ${booking.booking_time}`,
    `⏱️ Duration: ${booking.duration_minutes} minutes`,
    `📞 Mode: ${booking.consultation_mode}`,
    ``,
    `*Amount: ₹${Number(booking.amount).toFixed(0)}*`,
    `Payment: ${booking.payment_status.toUpperCase()}`,
    booking.claimed_utr ? `UTR: ${booking.claimed_utr}` : '',
    ``,
    `🙏 Thank you for consulting with us!`,
  ].filter(Boolean).join('\n');
}

function BookingCard({ booking, astrologers, onUpdateBooking, onUpdatePayment }: {
  booking: any;
  astrologers: any[];
  onUpdateBooking: (id: string, status: string) => void;
  onUpdatePayment: (id: string, status: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const astrologer = astrologers.find((a: any) => a.id === booking.astrologer_id);

  const handleSendBill = () => {
    const phone = booking.customer_phone?.replace(/\D/g, '') || '';
    const fullPhone = phone.startsWith('91') ? phone : `91${phone}`;
    const message = generateBillMessage(booking, astrologer?.name || 'Astrologer');
    window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border-l-4 border border-border/50 shadow-sacred overflow-hidden ${BOOKING_STATUS_COLORS[booking.status] || ''}`}
    >
      <div className="p-4 cursor-pointer flex items-center justify-between" onClick={() => setExpanded(!expanded)}>
        <div>
          <p className="font-display text-base font-bold text-foreground">{booking.booking_id}</p>
          <p className="font-body text-xs text-muted-foreground">
            {booking.customer_name} • {astrologer?.name || 'Unknown'} • {booking.booking_date}
            {booking.customer_phone && ` • 📞 ${booking.customer_phone}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-body font-semibold ${PAYMENT_COLORS[booking.payment_status]}`}>
            {booking.payment_status}
          </span>
          <span className="font-display font-bold text-foreground">₹{booking.amount}</span>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      {expanded && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
          className="border-t border-border/30 p-4 bg-card/80 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm font-body">
            <div><span className="text-muted-foreground">Mode:</span> {booking.consultation_mode}</div>
            <div><span className="text-muted-foreground">Duration:</span> {booking.duration_minutes} min</div>
            <div><span className="text-muted-foreground">Time:</span> {booking.booking_time}</div>
            <div><span className="text-muted-foreground">Email:</span> {booking.customer_email || '—'}</div>
            {booking.birth_date && <div><span className="text-muted-foreground">Birth:</span> {booking.birth_date}</div>}
            {booking.birth_place && <div><span className="text-muted-foreground">Place:</span> {booking.birth_place}</div>}
          </div>
          {booking.notes && <p className="font-body text-sm text-muted-foreground italic">"{booking.notes}"</p>}

          <div>
            <p className="font-body text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Booking Status</p>
            <div className="flex flex-wrap gap-2">
              {BOOKING_STATUSES.map((s) => (
                <button key={s} onClick={() => onUpdateBooking(booking.id, s)} disabled={booking.status === s}
                  className={`px-3 py-1.5 rounded-lg text-xs font-body font-semibold transition-all ${
                    booking.status === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}>
                  {s.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-body text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Payment Status</p>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_STATUSES.map((s) => (
                <button key={s} onClick={() => onUpdatePayment(booking.id, s)} disabled={booking.payment_status === s}
                  className={`px-3 py-1.5 rounded-lg text-xs font-body font-semibold transition-all ${
                    booking.payment_status === s ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-border/30">
            <button onClick={handleSendBill} disabled={!booking.customer_phone}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-success text-white font-body text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
              <Send size={14} />
              {booking.customer_phone ? 'Send Bill via WhatsApp' : 'No phone number'}
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'bookings' | 'astrologers' | 'reviews' | 'horoscopes'>('bookings');
  const [showAddAstrologer, setShowAddAstrologer] = useState(false);
  const [newAstrologer, setNewAstrologer] = useState({
    name: '', bio: '', price_per_minute: '', experience_years: '',
    image_url: '', specializations: [] as string[], is_featured: false,
  });
  const [showAddHoroscope, setShowAddHoroscope] = useState(false);
  const [newHoroscope, setNewHoroscope] = useState({
    zodiac_sign: 'Aries', prediction: '', lucky_number: '', lucky_color: '', compatibility: '', mood: '',
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) navigate('/admin');
    });
  }, [navigate]);

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: async () => {
      const { data, error } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    refetchInterval: 5000,
  });

  const { data: astrologers = [] } = useQuery({
    queryKey: ['admin-astrologers'],
    queryFn: async () => {
      const { data, error } = await supabase.from('astrologers').select('*').order('name');
      if (error) throw error;
      return data;
    },
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: async () => {
      const { data, error } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const channel = supabase.channel('admin-bookings-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
        queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  const handleUpdateBookingStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('bookings').update({ status: status as any }).eq('id', id);
    if (error) toast({ variant: 'destructive', title: 'Update failed', description: error.message });
    else { toast({ title: `Status → ${status}` }); queryClient.invalidateQueries({ queryKey: ['admin-bookings'] }); }
  };

  const handleUpdatePaymentStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('bookings').update({ payment_status: status as any }).eq('id', id);
    if (error) toast({ variant: 'destructive', title: 'Update failed', description: error.message });
    else { toast({ title: `Payment → ${status}` }); queryClient.invalidateQueries({ queryKey: ['admin-bookings'] }); }
  };

  const handleAddAstrologer = async () => {
    if (!newAstrologer.name || !newAstrologer.price_per_minute) {
      toast({ variant: 'destructive', title: 'Name and price are required' }); return;
    }
    const { error } = await supabase.from('astrologers').insert({
      name: newAstrologer.name,
      bio: newAstrologer.bio || null,
      price_per_minute: parseFloat(newAstrologer.price_per_minute),
      experience_years: parseInt(newAstrologer.experience_years) || 0,
      image_url: newAstrologer.image_url || null,
      specializations: newAstrologer.specializations as any,
      is_featured: newAstrologer.is_featured,
    });
    if (error) toast({ variant: 'destructive', title: 'Failed', description: error.message });
    else {
      toast({ title: 'Astrologer added' });
      setNewAstrologer({ name: '', bio: '', price_per_minute: '', experience_years: '', image_url: '', specializations: [], is_featured: false });
      setShowAddAstrologer(false);
      queryClient.invalidateQueries({ queryKey: ['admin-astrologers'] });
      queryClient.invalidateQueries({ queryKey: ['astrologers'] });
    }
  };

  const handleDeleteAstrologer = async (id: string) => {
    const { error } = await supabase.from('astrologers').delete().eq('id', id);
    if (error) toast({ variant: 'destructive', title: 'Delete failed', description: error.message });
    else { toast({ title: 'Astrologer removed' }); queryClient.invalidateQueries({ queryKey: ['admin-astrologers'] }); queryClient.invalidateQueries({ queryKey: ['astrologers'] }); }
  };

  const handleToggleAvailability = async (id: string, current: boolean) => {
    const { error } = await supabase.from('astrologers').update({ is_available: !current }).eq('id', id);
    if (error) toast({ variant: 'destructive', title: 'Update failed' });
    else { toast({ title: `Astrologer ${!current ? 'online' : 'offline'}` }); queryClient.invalidateQueries({ queryKey: ['admin-astrologers'] }); queryClient.invalidateQueries({ queryKey: ['astrologers'] }); }
  };

  const handleDeleteReview = async (id: string) => {
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) toast({ variant: 'destructive', title: 'Delete failed' });
    else { toast({ title: 'Review deleted' }); queryClient.invalidateQueries({ queryKey: ['admin-reviews'] }); }
  };

  const handleAddHoroscope = async () => {
    if (!newHoroscope.prediction) { toast({ variant: 'destructive', title: 'Prediction is required' }); return; }
    const { error } = await supabase.from('horoscopes').insert({
      zodiac_sign: newHoroscope.zodiac_sign,
      prediction: newHoroscope.prediction,
      lucky_number: newHoroscope.lucky_number ? parseInt(newHoroscope.lucky_number) : null,
      lucky_color: newHoroscope.lucky_color || null,
      compatibility: newHoroscope.compatibility || null,
      mood: newHoroscope.mood || null,
    });
    if (error) toast({ variant: 'destructive', title: 'Failed', description: error.message });
    else {
      toast({ title: 'Horoscope added' });
      setNewHoroscope({ zodiac_sign: 'Aries', prediction: '', lucky_number: '', lucky_color: '', compatibility: '', mood: '' });
      setShowAddHoroscope(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin');
  };

  // Stats
  const todayBookings = bookings.filter((b: any) => new Date(b.created_at).toDateString() === new Date().toDateString());
  const todayRevenue = todayBookings.filter((b: any) => b.payment_status === 'verified').reduce((sum: number, b: any) => sum + Number(b.amount), 0);
  const pendingCount = bookings.filter((b: any) => b.status === 'pending').length;

  const stats = [
    { label: 'Bookings Today', value: String(todayBookings.length), icon: Calendar },
    { label: 'Revenue', value: `₹${todayRevenue.toLocaleString()}`, icon: DollarSign },
    { label: 'Astrologers', value: String(astrologers.length), icon: Users },
    { label: 'Pending', value: String(pendingCount), icon: Clock },
  ];

  const filtered = bookings.filter((b: any) => {
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    const matchSearch = !searchTerm || b.booking_id.toLowerCase().includes(searchTerm.toLowerCase()) || b.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  const SPEC_OPTIONS = Object.keys(SPECIALIZATION_LABELS);

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-10">
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Dashboard</h1>
              <p className="font-body text-muted-foreground mt-1">Manage consultations & astrologers</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-success animate-pulse" />
                <span className="font-body text-sm text-muted-foreground">Live</span>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                <LogOut size={14} /> Logout
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="bg-card rounded-2xl border border-border/50 p-5 shadow-sacred">
                <div className="w-9 h-9 rounded-xl bg-secondary/10 flex items-center justify-center mb-3">
                  <s.icon size={18} className="text-secondary" />
                </div>
                <p className="font-display text-2xl font-bold text-foreground">{s.value}</p>
                <p className="font-body text-xs text-muted-foreground mt-1">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto">
            {(['bookings', 'astrologers', 'reviews', 'horoscopes'] as const).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-full font-body text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === tab ? 'bg-primary text-primary-foreground shadow-sacred' : 'bg-card border border-border text-muted-foreground hover:text-foreground'
                }`}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* ============ BOOKINGS TAB ============ */}
          {activeTab === 'bookings' && (
            <>
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Search bookings..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 rounded-xl" />
                </div>
                <div className="flex gap-2 overflow-x-auto">
                  {['all', ...BOOKING_STATUSES].map((s) => (
                    <button key={s} onClick={() => setStatusFilter(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-body font-semibold whitespace-nowrap ${
                        statusFilter === s ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground'
                      }`}>
                      {s === 'all' ? 'All' : s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                {isLoading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />) :
                  filtered.map((b: any) => (
                    <BookingCard key={b.id} booking={b} astrologers={astrologers}
                      onUpdateBooking={handleUpdateBookingStatus} onUpdatePayment={handleUpdatePaymentStatus} />
                  ))}
                {!isLoading && filtered.length === 0 && (
                  <p className="text-center py-10 font-body text-muted-foreground">No bookings found</p>
                )}
              </div>
            </>
          )}

          {/* ============ ASTROLOGERS TAB ============ */}
          {activeTab === 'astrologers' && (
            <>
              <Button onClick={() => setShowAddAstrologer(!showAddAstrologer)} className="mb-6 gap-2 bg-secondary text-secondary-foreground">
                <Plus size={16} /> Add Astrologer
              </Button>

              {showAddAstrologer && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-card rounded-2xl border border-border/50 p-6 mb-6 shadow-sacred space-y-4">
                  <h3 className="font-display text-lg font-semibold">New Astrologer</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input placeholder="Name *" value={newAstrologer.name} onChange={(e) => setNewAstrologer({ ...newAstrologer, name: e.target.value })} />
                    <Input placeholder="Price per minute (₹) *" type="number" value={newAstrologer.price_per_minute} onChange={(e) => setNewAstrologer({ ...newAstrologer, price_per_minute: e.target.value })} />
                    <Input placeholder="Experience (years)" type="number" value={newAstrologer.experience_years} onChange={(e) => setNewAstrologer({ ...newAstrologer, experience_years: e.target.value })} />
                    <Input placeholder="Image URL" value={newAstrologer.image_url} onChange={(e) => setNewAstrologer({ ...newAstrologer, image_url: e.target.value })} />
                  </div>
                  <textarea placeholder="Bio" value={newAstrologer.bio} onChange={(e) => setNewAstrologer({ ...newAstrologer, bio: e.target.value })}
                    rows={3} className="w-full px-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30 resize-none" />
                  <div>
                    <p className="font-body text-sm font-medium mb-2">Specializations</p>
                    <div className="flex flex-wrap gap-2">
                      {SPEC_OPTIONS.map((s) => (
                        <button key={s} onClick={() => {
                          const specs = newAstrologer.specializations.includes(s)
                            ? newAstrologer.specializations.filter((x) => x !== s)
                            : [...newAstrologer.specializations, s];
                          setNewAstrologer({ ...newAstrologer, specializations: specs });
                        }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-body font-semibold transition-all ${
                            newAstrologer.specializations.includes(s) ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground'
                          }`}>
                          {SPECIALIZATION_LABELS[s]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center gap-2 font-body text-sm cursor-pointer">
                    <input type="checkbox" checked={newAstrologer.is_featured} onChange={(e) => setNewAstrologer({ ...newAstrologer, is_featured: e.target.checked })} />
                    Featured Astrologer
                  </label>
                  <Button onClick={handleAddAstrologer} className="bg-secondary text-secondary-foreground">Add Astrologer</Button>
                </motion.div>
              )}

              <div className="space-y-3">
                {astrologers.map((a: any) => (
                  <div key={a.id} className="bg-card rounded-xl border border-border/50 p-4 shadow-sacred flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {a.image_url ? <img src={a.image_url} alt={a.name} className="w-full h-full object-cover rounded-full" /> : <span className="text-2xl">🔮</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-sm font-bold text-foreground">{a.name}</p>
                      <p className="font-body text-xs text-muted-foreground">
                        {a.experience_years} yrs • ₹{a.price_per_minute}/min • {(a.specializations || []).map((s: string) => SPECIALIZATION_LABELS[s] || s).join(', ')}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star size={12} className="text-accent fill-accent" />
                        <span className="text-xs font-body">{a.rating}</span>
                        <span className={`ml-2 text-xs font-semibold ${a.is_available ? 'text-success' : 'text-muted-foreground'}`}>
                          {a.is_available ? '🟢 Online' : '⚪ Offline'}
                        </span>
                        {a.is_featured && <span className="ml-2 text-xs text-secondary font-semibold">⭐ Featured</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleToggleAvailability(a.id, a.is_available)}
                        className="p-2 rounded-lg hover:bg-muted transition-colors" title="Toggle availability">
                        {a.is_available ? <ToggleRight size={20} className="text-success" /> : <ToggleLeft size={20} className="text-muted-foreground" />}
                      </button>
                      <button onClick={() => handleDeleteAstrologer(a.id)}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors" title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                {astrologers.length === 0 && <p className="text-center py-10 font-body text-muted-foreground">No astrologers added yet</p>}
              </div>
            </>
          )}

          {/* ============ REVIEWS TAB ============ */}
          {activeTab === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((r: any) => (
                <div key={r.id} className="bg-card rounded-xl border border-border/50 p-4 shadow-sacred flex items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => <Star key={s} size={14} className={s <= r.rating ? 'text-accent fill-accent' : 'text-muted-foreground/20'} />)}
                      </div>
                      <span className="font-body text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="font-body text-sm font-semibold">{r.customer_name || 'Anonymous'}</p>
                    {r.comment && <p className="font-body text-sm text-muted-foreground mt-1">"{r.comment}"</p>}
                  </div>
                  <button onClick={() => handleDeleteReview(r.id)} className="p-2 hover:bg-destructive/10 text-destructive rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {reviews.length === 0 && <p className="text-center py-10 font-body text-muted-foreground">No reviews yet</p>}
            </div>
          )}

          {/* ============ HOROSCOPES TAB ============ */}
          {activeTab === 'horoscopes' && (
            <>
              <Button onClick={() => setShowAddHoroscope(!showAddHoroscope)} className="mb-6 gap-2 bg-secondary text-secondary-foreground">
                <Plus size={16} /> Add Today's Horoscope
              </Button>

              {showAddHoroscope && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-card rounded-2xl border border-border/50 p-6 mb-6 shadow-sacred space-y-4">
                  <h3 className="font-display text-lg font-semibold">New Horoscope Entry</h3>
                  <select value={newHoroscope.zodiac_sign} onChange={(e) => setNewHoroscope({ ...newHoroscope, zodiac_sign: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30">
                    {['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'].map((z) => (
                      <option key={z} value={z}>{z}</option>
                    ))}
                  </select>
                  <textarea placeholder="Prediction *" value={newHoroscope.prediction} onChange={(e) => setNewHoroscope({ ...newHoroscope, prediction: e.target.value })}
                    rows={4} className="w-full px-4 py-3 rounded-xl bg-background border border-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30 resize-none" />
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="Lucky Number" type="number" value={newHoroscope.lucky_number} onChange={(e) => setNewHoroscope({ ...newHoroscope, lucky_number: e.target.value })} />
                    <Input placeholder="Lucky Color" value={newHoroscope.lucky_color} onChange={(e) => setNewHoroscope({ ...newHoroscope, lucky_color: e.target.value })} />
                    <Input placeholder="Compatibility" value={newHoroscope.compatibility} onChange={(e) => setNewHoroscope({ ...newHoroscope, compatibility: e.target.value })} />
                    <Input placeholder="Mood" value={newHoroscope.mood} onChange={(e) => setNewHoroscope({ ...newHoroscope, mood: e.target.value })} />
                  </div>
                  <Button onClick={handleAddHoroscope} className="bg-secondary text-secondary-foreground">Publish Horoscope</Button>
                </motion.div>
              )}

              <p className="font-body text-sm text-muted-foreground mb-4">Manage daily horoscope predictions from the form above. Published horoscopes appear on the Horoscope page.</p>
            </>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
