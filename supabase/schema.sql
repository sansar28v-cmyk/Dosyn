-- ============================================================
-- Dosyn Supabase Schema + Row Level Security (RLS)
-- Paste this into Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  name text not null default '',
  phone text default '',
  role text not null default 'patient' check (role in ('patient', 'caregiver')),
  age integer,
  conditions text[] default '{}',
  allergies text[] default '{}',
  emergency_contact jsonb,
  preferred_language text default 'en',
  large_text_mode boolean default false,
  created_at timestamptz default now()
);

-- 2. Medicines
create table if not exists public.medicines (
  id text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  dosage text not null,
  frequency text default 'Once daily',
  times text[] default '{08:00}',
  days_of_week integer[] default '{0,1,2,3,4,5,6}',
  duration text default 'Ongoing',
  instructions text default '',
  category text default 'General',
  start_date date default current_date,
  end_date date,
  quantity integer default 30,
  total_quantity integer default 30,
  refill_threshold integer default 5,
  reminder_enabled boolean default true,
  is_long_term boolean default false,
  created_at timestamptz default now()
);

-- 3. Dose Logs (unique per scheduled dose slot so updates never duplicate)
create table if not exists public.dose_logs (
  id text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  medicine_id text not null references public.medicines(id) on delete cascade,
  date date not null default current_date,
  scheduled_time text not null default '',
  status text not null check (status in ('taken', 'missed', 'skipped')),
  notes text default '',
  timestamp timestamptz default now(),
  unique (user_id, medicine_id, date, scheduled_time)
);

-- 4. Caregiver Links (bidirectional email sync with explicit consent)
create table if not exists public.caregiver_links (
  id text primary key,
  patient_id uuid references public.profiles(id) on delete cascade,
  patient_email text not null,
  patient_name text default '',
  caregiver_id uuid references public.profiles(id) on delete cascade,
  caregiver_email text not null,
  caregiver_name text default '',
  relationship text default 'Family Caregiver',
  consent_granted boolean default true,
  missed_dose_alerts boolean default true,
  status text default 'active',
  created_at timestamptz default now()
);

-- 5. Notifications (refill alerts + caregiver missed-dose alerts)
create table if not exists public.notifications (
  id text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  medicine_id text,
  patient_id uuid,
  type text not null,
  title text not null,
  message text not null,
  read boolean default false,
  created_at timestamptz default now()
);

-- Auto-create profile and auto-link any pending caregiver/patient invitations on signup (email or Google)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
declare
  user_role text := coalesce(new.raw_user_meta_data->>'role', 'patient');
  user_name text := coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1));
begin
  insert into public.profiles (id, email, name, role)
  values (new.id, lower(new.email), user_name, case when user_role = 'caregiver' then 'caregiver' else 'patient' end)
  on conflict (id) do update set
    name = coalesce(nullif(excluded.name, ''), public.profiles.name),
    email = lower(new.email);

  -- Auto-link pending invitations matching this email
  update public.caregiver_links
  set caregiver_id = new.id,
      caregiver_name = user_name,
      status = case when consent_granted then 'active' else 'paused' end
  where lower(caregiver_email) = lower(new.email);

  update public.caregiver_links
  set patient_id = new.id,
      patient_name = user_name,
      status = case when consent_granted then 'active' else 'pending_consent' end
  where lower(patient_email) = lower(new.email);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.medicines enable row level security;
alter table public.dose_logs enable row level security;
alter table public.caregiver_links enable row level security;
alter table public.notifications enable row level security;

-- Helper: can current user read a given patient's data?
create or replace function public.is_authorized_caregiver(target_patient uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.caregiver_links
    where patient_id = target_patient
      and consent_granted = true
      and (
        caregiver_id = auth.uid()
        or lower(caregiver_email) = lower(coalesce(auth.jwt()->>'email', ''))
      )
  );
$$;

-- Policies: profiles
create policy "Users can view own profile" on public.profiles
  for select using (id = auth.uid() or public.is_authorized_caregiver(id));
create policy "Users can update own profile" on public.profiles
  for update using (id = auth.uid());
create policy "Users can insert own profile" on public.profiles
  for insert with check (id = auth.uid());

-- Policies: medicines
create policy "Patients manage own meds & caregivers view" on public.medicines
  for select using (user_id = auth.uid() or public.is_authorized_caregiver(user_id));
create policy "Patients insert own meds" on public.medicines
  for insert with check (user_id = auth.uid());
create policy "Patients update own meds" on public.medicines
  for update using (user_id = auth.uid());
create policy "Patients delete own meds" on public.medicines
  for delete using (user_id = auth.uid());

-- Policies: dose_logs
create policy "Patients manage own logs & caregivers view" on public.dose_logs
  for select using (user_id = auth.uid() or public.is_authorized_caregiver(user_id));
create policy "Patients insert own logs" on public.dose_logs
  for insert with check (user_id = auth.uid());
create policy "Patients update own logs" on public.dose_logs
  for update using (user_id = auth.uid());

-- Policies: caregiver_links
create policy "View own caregiver links" on public.caregiver_links
  for select using (
    patient_id = auth.uid()
    or caregiver_id = auth.uid()
    or lower(patient_email) = lower(coalesce(auth.jwt()->>'email', ''))
    or lower(caregiver_email) = lower(coalesce(auth.jwt()->>'email', ''))
  );
create policy "Create caregiver links" on public.caregiver_links
  for insert with check (
    patient_id = auth.uid()
    or caregiver_id = auth.uid()
  );
create policy "Update own caregiver links" on public.caregiver_links
  for update using (patient_id = auth.uid() or caregiver_id = auth.uid());
create policy "Delete own caregiver links" on public.caregiver_links
  for delete using (patient_id = auth.uid() or caregiver_id = auth.uid());

-- Policies: notifications
create policy "View own notifications" on public.notifications
  for select using (user_id = auth.uid());
create policy "Insert notifications" on public.notifications
  for insert with check (true);
create policy "Update own notifications" on public.notifications
  for update using (user_id = auth.uid());
