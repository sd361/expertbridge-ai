-- ExpertBridge AI MVP v0.3 — PostgreSQL / Supabase
-- Run once in a NEW Supabase project's SQL Editor. Development baseline: adults 18+.
-- Bookings are created only with book_expert_slot(), not direct table INSERT.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  preferred_language text not null default 'ar' check (preferred_language in ('ar','en')),
  city text,
  country_code text,
  created_at timestamptz not null default now()
);

create or replace function public.create_profile_after_signup()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
 insert into public.profiles(id, full_name, preferred_language)
 values (new.id, coalesce(left(new.raw_user_meta_data ->> 'full_name',120),''),
         case when new.raw_user_meta_data ->> 'preferred_language' = 'en' then 'en' else 'ar' end)
 on conflict (id) do nothing;
 return new;
end;$$;
drop trigger if exists create_profile_after_signup on auth.users;
create trigger create_profile_after_signup after insert on auth.users
for each row execute function public.create_profile_after_signup();

-- Expert status is approved by platform operators, never settable from a browser.
create table if not exists public.experts (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 headline_ar text not null,
 headline_en text not null,
 bio_ar text,
 bio_en text,
 category text not null,
 experience_years smallint check (experience_years between 0 and 60),
 rate_iqd integer not null check (rate_iqd between 0 and 5000000),
 is_approved boolean not null default false,
 accepting_bookings boolean not null default false,
 created_at timestamptz not null default now()
);

create table if not exists public.expert_applications (
 id uuid primary key default gen_random_uuid(),
 applicant_id uuid not null references public.profiles(id) on delete cascade,
 category text not null,
 qualifications text not null,
 status text not null default 'submitted' check(status in ('submitted','reviewing','approved','rejected')),
 submitted_at timestamptz not null default now(),
 unique(applicant_id)
);

-- Expert makes available slots, stored in UTC, never overlapping for same expert.
create extension if not exists btree_gist;
create table if not exists public.expert_slots (
 id uuid primary key default gen_random_uuid(),
 expert_id uuid not null references public.experts(user_id) on delete cascade,
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 created_at timestamptz not null default now(),
 check (ends_at > starts_at),
 check (ends_at <= starts_at + interval '4 hours'),
 exclude using gist (expert_id with =, tstzrange(starts_at,ends_at,'[)') with &&)
);

create table if not exists public.bookings (
 id uuid primary key default gen_random_uuid(),
 slot_id uuid not null references public.expert_slots(id) on delete restrict,
 learner_id uuid not null references public.profiles(id) on delete restrict,
 expert_id uuid not null references public.experts(user_id) on delete restrict,
 topic text not null check (char_length(topic) between 3 and 500),
 price_iqd integer not null check(price_iqd >= 0),
 status text not null default 'requested' check(status in ('requested','confirmed','completed','cancelled')),
 created_at timestamptz not null default now()
);
-- Avoid double booking even if clients race. Cancelled slot may be rebooked.
create unique index if not exists bookings_one_active_per_slot
 on public.bookings(slot_id) where status <> 'cancelled';
create index if not exists bookings_learner_idx on public.bookings(learner_id);
create index if not exists bookings_expert_idx on public.bookings(expert_id);
create index if not exists slots_expert_start_idx on public.expert_slots(expert_id,starts_at);

create table if not exists public.courses (
 id uuid primary key default gen_random_uuid(),
 expert_id uuid not null references public.experts(user_id) on delete restrict,
 title_ar text not null,
 title_en text not null,
 description_ar text,
 description_en text,
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.lessons (
 id uuid primary key default gen_random_uuid(),
 course_id uuid not null references public.courses(id) on delete cascade,
 title_ar text not null,
 title_en text not null,
 order_index int not null check(order_index >= 0),
 video_object_path text, -- private object path, never a public streaming URL
 duration_seconds int check(duration_seconds >= 0),
 unique(course_id,order_index)
);
create table if not exists public.enrollments (
 learner_id uuid not null references public.profiles(id) on delete cascade,
 course_id uuid not null references public.courses(id) on delete cascade,
 joined_at timestamptz not null default now(),
 primary key (learner_id,course_id)
);
create table if not exists public.lesson_progress (
 learner_id uuid not null references public.profiles(id) on delete cascade,
 lesson_id uuid not null references public.lessons(id) on delete cascade,
 completed_at timestamptz not null default now(),
 primary key (learner_id,lesson_id)
);
create table if not exists public.learning_goals (
 id uuid primary key default gen_random_uuid(),
 learner_id uuid not null references public.profiles(id) on delete cascade,
 title text not null check(char_length(title) between 3 and 200),
 status text not null default 'active' check(status in ('active','paused','completed')),
 created_at timestamptz not null default now()
);
create table if not exists public.tech_updates (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 category text not null,
 source_url text not null check (source_url ~ '^https://'),
 source_name text not null,
 published_at timestamptz,
 reviewed boolean not null default false,
 created_at timestamptz not null default now(),
 unique(source_url)
);

-- No browser direct writes to payments: only trusted server/webhook.
create table if not exists public.payments (
 id uuid primary key default gen_random_uuid(),
 booking_id uuid unique not null references public.bookings(id) on delete restrict,
 provider text not null,
 provider_reference text unique,
 amount_iqd integer not null check(amount_iqd >= 0),
 status text not null default 'pending' check(status in ('pending','paid','refunded','failed')),
 created_at timestamptz not null default now()
);

-- Approvals and lesson video uploads are admin/trusted-server operations until expert roles implemented.
alter table public.profiles enable row level security;
alter table public.experts enable row level security;
alter table public.expert_applications enable row level security;
alter table public.expert_slots enable row level security;
alter table public.bookings enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.learning_goals enable row level security;
alter table public.tech_updates enable row level security;
alter table public.payments enable row level security;

-- No broad UPDATE access to profiles: prevent role/status tampering (managed server-side for beta).
create policy "profiles_read_own" on public.profiles for select to authenticated
 using (id = (select auth.uid()));
create policy "profiles_read_public_experts" on public.profiles for select to authenticated
 using (exists(select 1 from public.experts e where e.user_id = profiles.id and e.is_approved));

create policy "experts_public_approved" on public.experts for select to anon,authenticated
 using (is_approved = true);
create policy "experts_own" on public.experts for select to authenticated
 using (user_id = (select auth.uid()));
create policy "applications_submit" on public.expert_applications for insert to authenticated
 with check (applicant_id = (select auth.uid()) and status = 'submitted');
create policy "applications_read_own" on public.expert_applications for select to authenticated
 using (applicant_id = (select auth.uid()));

create policy "slots_read_approved" on public.expert_slots for select to anon,authenticated
 using (starts_at > now() and exists(select 1 from public.experts e where e.user_id = expert_id and e.is_approved and e.accepting_bookings));
create policy "slots_read_own" on public.expert_slots for select to authenticated
 using (expert_id = (select auth.uid()));
create policy "slots_create_own" on public.expert_slots for insert to authenticated
 with check (expert_id = (select auth.uid()) and starts_at > now() and
 exists(select 1 from public.experts e where e.user_id = expert_id and e.is_approved and e.accepting_bookings));
create policy "slots_delete_own_unbooked" on public.expert_slots for delete to authenticated
 using (expert_id = (select auth.uid()) and not exists (select 1 from public.bookings b where b.slot_id = id));

create policy "bookings_participants_read" on public.bookings for select to authenticated
 using (learner_id = (select auth.uid()) or expert_id = (select auth.uid()));

create policy "courses_public_published" on public.courses for select to anon,authenticated
 using(published = true);
create policy "courses_expert_own" on public.courses for select to authenticated
 using(expert_id = (select auth.uid()));
create policy "lessons_public_published" on public.lessons for select to anon,authenticated
 using(exists(select 1 from public.courses c where c.id=course_id and c.published=true));
create policy "enrollments_own_read" on public.enrollments for select to authenticated
 using(learner_id=(select auth.uid()));
create policy "enrollments_own_insert" on public.enrollments for insert to authenticated
 with check (learner_id=(select auth.uid()) and exists(select 1 from public.courses c where c.id=course_id and c.published));
create policy "progress_own_read" on public.lesson_progress for select to authenticated
 using(learner_id=(select auth.uid()));
create policy "progress_own_insert" on public.lesson_progress for insert to authenticated
 with check (learner_id=(select auth.uid()) and exists(
  select 1 from public.lessons l join public.enrollments en on en.course_id=l.course_id
  where l.id=lesson_id and en.learner_id=(select auth.uid())));
create policy "progress_own_delete" on public.lesson_progress for delete to authenticated
 using(learner_id=(select auth.uid()));
create policy "goals_own_select" on public.learning_goals for select to authenticated
 using(learner_id=(select auth.uid()));
create policy "goals_own_insert" on public.learning_goals for insert to authenticated
 with check(learner_id=(select auth.uid()) and status='active');
create policy "updates_reviewed_public" on public.tech_updates for select to anon,authenticated
 using(reviewed = true);
create policy "payments_participants_read" on public.payments for select to authenticated
 using(exists(select 1 from public.bookings b where b.id=booking_id and
 (b.learner_id=(select auth.uid()) or b.expert_id=(select auth.uid()))));

-- SERVER-OWNED SECURITY DEFINER operation: read actual price from approved expert, lock slot.
create or replace function public.book_expert_slot(p_slot_id uuid, p_topic text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_slot public.expert_slots%rowtype; v_rate integer; v_id uuid;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if p_topic is null or length(trim(p_topic)) < 3 or length(p_topic) > 500 then
  raise exception 'Invalid topic'; end if;
 select * into v_slot from public.expert_slots where id=p_slot_id for update;
 if not found or v_slot.starts_at <= now() then raise exception 'Slot unavailable'; end if;
 if v_slot.expert_id=auth.uid() then raise exception 'Cannot book own slot'; end if;
 select rate_iqd into v_rate from public.experts
 where user_id=v_slot.expert_id and is_approved and accepting_bookings;
 if not found then raise exception 'Expert unavailable'; end if;
 if exists(select 1 from public.bookings where slot_id=p_slot_id and status <> 'cancelled') then
  raise exception 'Already booked'; end if;
 insert into public.bookings(slot_id,learner_id,expert_id,topic,price_iqd)
 values(p_slot_id,auth.uid(),v_slot.expert_id,trim(p_topic),v_rate)
 returning id into v_id;
 return v_id;
end; $$;
revoke all on function public.book_expert_slot(uuid,text) from public,anon;
grant execute on function public.book_expert_slot(uuid,text) to authenticated;

create or replace function public.cancel_my_booking(p_booking_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n int;
begin
 update public.bookings b set status='cancelled'
 where b.id=p_booking_id and b.learner_id=auth.uid()
 and b.status='requested'
 and exists(select 1 from public.expert_slots s where s.id=b.slot_id and s.starts_at > now()+ interval '24 hours');
 get diagnostics n = row_count;
 return n=1;
end; $$;
revoke all on function public.cancel_my_booking(uuid) from public,anon;
grant execute on function public.cancel_my_booking(uuid) to authenticated;

-- No service_role keys in client files. Never expose private videos directly.
-- Add independent admin workflows, payment webhook verification and audit logs before real money.
