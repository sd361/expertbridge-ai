-- Apply after 001_initial_schema.sql, including on existing beta databases.
-- Expose availability only, without granting access to booking records.
create or replace function public.list_available_expert_slots(p_expert_id uuid)
returns table(id uuid, starts_at timestamptz, ends_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select s.id, s.starts_at, s.ends_at
  from public.expert_slots s
  join public.experts e on e.user_id = s.expert_id
  where s.expert_id = p_expert_id
    and s.starts_at > now()
    and e.is_approved
    and e.accepting_bookings
    and not exists (
      select 1 from public.bookings b
      where b.slot_id = s.id and b.status <> 'cancelled'
    )
  order by s.starts_at, s.id
  limit 30
$$;

revoke all on function public.list_available_expert_slots(uuid) from public;
grant execute on function public.list_available_expert_slots(uuid) to anon, authenticated;
