-- Snap & Snack Queue — Queue-Only PostgreSQL Schema
-- Run this in a NEW empty Supabase project (SQL Editor).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Events
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('Wedding', 'Birthday', 'Graduation', 'Corporate', 'School', 'Other')),
  event_code TEXT NOT NULL UNIQUE,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  avg_shoot_minutes INTEGER NOT NULL DEFAULT 5 CHECK (avg_shoot_minutes BETWEEN 1 AND 60),
  status TEXT NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'ACTIVE', 'CLOSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Only one event may be ACTIVE at a time
CREATE UNIQUE INDEX IF NOT EXISTS events_single_active_idx
  ON public.events (status)
  WHERE status = 'ACTIVE';

-- 2. Guests
CREATE TABLE IF NOT EXISTS public.guests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  guest_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS guests_event_id_idx ON public.guests (event_id);

-- 3. Queue Entries
CREATE TABLE IF NOT EXISTS public.queue_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  guest_id UUID NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
  queue_number INTEGER NOT NULL,
  scheduled_shoot_time TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'WAITING' CHECK (status IN ('WAITING', 'REMINDED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT queue_entries_event_queue_number_unique UNIQUE (event_id, queue_number)
);

-- Only one guest may be IN_PROGRESS per event
CREATE UNIQUE INDEX IF NOT EXISTS queue_entries_single_in_progress_idx
  ON public.queue_entries (event_id)
  WHERE status = 'IN_PROGRESS';

CREATE INDEX IF NOT EXISTS queue_entries_event_id_idx ON public.queue_entries (event_id);
CREATE INDEX IF NOT EXISTS queue_entries_guest_id_idx ON public.queue_entries (guest_id);

-- 4. Alert Logs
CREATE TABLE IF NOT EXISTS public.alert_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  guest_id UUID NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('GET_READY', 'YOUR_TURN')),
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS alert_logs_event_id_idx ON public.alert_logs (event_id);
CREATE INDEX IF NOT EXISTS alert_logs_guest_id_idx ON public.alert_logs (guest_id);

-- 5. Enable Row Level Security with NO public policies
-- All reads/writes go through server-side Next.js API routes using SUPABASE_SERVICE_ROLE_KEY.
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queue_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alert_logs ENABLE ROW LEVEL SECURITY;
