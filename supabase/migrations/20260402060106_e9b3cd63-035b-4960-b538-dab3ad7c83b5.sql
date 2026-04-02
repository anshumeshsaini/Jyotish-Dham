
-- Astrologer specialization enum
CREATE TYPE public.astrologer_specialization AS ENUM (
  'vedic', 'numerology', 'tarot', 'palmistry', 'vastu', 'kundli', 'prashna', 'muhurta'
);

-- Booking status enum
CREATE TYPE public.booking_status AS ENUM (
  'pending', 'confirmed', 'in_progress', 'completed', 'cancelled'
);

-- Consultation mode enum
CREATE TYPE public.consultation_mode AS ENUM ('chat', 'call', 'video');

-- Astrologers table
CREATE TABLE public.astrologers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  specializations astrologer_specialization[] NOT NULL DEFAULT '{}',
  experience_years INTEGER NOT NULL DEFAULT 0,
  rating NUMERIC(2,1) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  price_per_minute NUMERIC(10,2) NOT NULL,
  image_url TEXT,
  bio TEXT,
  languages TEXT[] DEFAULT ARRAY['Hindi', 'English'],
  is_available BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  total_consultations INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Bookings table
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id TEXT NOT NULL UNIQUE,
  astrologer_id UUID REFERENCES public.astrologers(id) ON DELETE CASCADE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_email TEXT,
  consultation_mode consultation_mode DEFAULT 'call',
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  duration_minutes INTEGER DEFAULT 30,
  amount NUMERIC(10,2) NOT NULL,
  status booking_status DEFAULT 'pending',
  notes TEXT,
  birth_date DATE,
  birth_time TIME,
  birth_place TEXT,
  payment_status public.payment_status DEFAULT 'pending',
  claimed_utr TEXT,
  payment_proof_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Daily horoscopes table
CREATE TABLE public.horoscopes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zodiac_sign TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  prediction TEXT NOT NULL,
  lucky_number INTEGER,
  lucky_color TEXT,
  compatibility TEXT,
  mood TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(zodiac_sign, date)
);

-- Add astrologer_id to reviews
ALTER TABLE public.reviews ADD COLUMN astrologer_id UUID REFERENCES public.astrologers(id) ON DELETE SET NULL;

-- RLS
ALTER TABLE public.astrologers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.horoscopes ENABLE ROW LEVEL SECURITY;

-- Astrologers: public read
CREATE POLICY "Anyone can view astrologers" ON public.astrologers FOR SELECT USING (true);
CREATE POLICY "Admins manage astrologers" ON public.astrologers FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'));

-- Bookings: public insert, public read, admin update/delete
CREATE POLICY "Anyone can create bookings" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view bookings" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Admins update bookings" ON public.bookings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Admins delete bookings" ON public.bookings FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'owner'));

-- Horoscopes: public read, admin manage
CREATE POLICY "Anyone can view horoscopes" ON public.horoscopes FOR SELECT USING (true);
CREATE POLICY "Admins manage horoscopes" ON public.horoscopes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'owner'));

-- Realtime for bookings
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
