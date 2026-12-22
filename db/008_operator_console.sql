-- ExpertBridge operator console. Install after 007. Permission comes from a
-- database-owned membership, never profile edits, sign-up order or JWT metadata.
create table eb_private.operators (
 user_id uuid primary key references auth.users(id) on delete cascade,
 access_level text not null check (access_level in ('owner','reviewer','suspended')),
 changed_at timestamptz not null default now()
);
create unique index eb_single_owner on eb_private.operators(access_level) where access_level='owner';
create table eb_private.operator_events (
 id bigint generated always as identity primary key,
 acted_at timestamptz not null default clock_timestamp(),
 actor uuid not null, operation text not null, target uuid not null, prior text, outcome text not null
);
create index eb_events_time on eb_private.operator_events(acted_at desc,id desc);
alter table eb_private.operators enable row level security;
alter table eb_private.operator_events enable row level security;
revoke all on eb_private.operators, eb_private.operator_events from public,anon,authenticated;
create policy private_operator_access on eb_private.operators as restrictive for all to anon,authenticated using(false) with check(false);
create policy private_operator_log on eb_private.operator_events as restrictive for all to anon,authenticated using(false) with check(false);

-- Trusted SQL editor only, never granted to an app identity. A specific, confirmed
-- account must be selected by the database operator. The unique index handles races.
create function eb_private.activate_first_owner(account uuid) returns text
 language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from auth.users u join public.profiles p on u.id=p.id where u.id=account
  and u.email is not null and u.email_confirmed_at is not null and not u.is_anonymous
  and u.deleted_at is null and (u.banned_until is null or u.banned_until<now()))
 then raise exception 'verified_account_required'; end if;
 if exists(select from eb_private.operators where access_level='owner') then raise exception 'already_configured'; end if;
 insert into eb_private.operators(user_id,access_level) values(account,'owner');
 insert into eb_private.operator_events(actor,operation,target,outcome) values(account,'activate',account,'owner');
 return 'activated';
end $$;
revoke all on function eb_private.activate_first_owner(uuid) from public,anon,authenticated;

-- Live session and confirmed identity are required for staff requests, even if
-- a previous request in this tab was authorized. Revoke by deleting membership.
create function eb_private.console_access() returns text
 language sql stable security definer set search_path='' as $$
 select o.access_level from eb_private.operators o join auth.users u on u.id=o.user_id
 join auth.sessions s on s.user_id=u.id and s.id=(auth.jwt()->>'session_id')::uuid
 where o.user_id=auth.uid() and o.access_level in ('owner','reviewer')
 and (s.not_after is null or s.not_after>now()) and u.email_confirmed_at is not null
 and u.deleted_at is null and not u.is_anonymous and (u.banned_until is null or u.banned_until<now())
$$;
revoke all on function eb_private.console_access() from public,anon,authenticated;

-- App suspension does not destroy an Auth account. It takes effect on the next
-- protected operation, including RPCs issued with an existing session.
create function eb_private.can_use_app() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and not exists(
  select 1 from eb_private.operators where user_id=auth.uid() and access_level='suspended')
$$;
revoke all on function eb_private.can_use_app() from public,anon,authenticated;
grant execute on function eb_private.can_use_app() to authenticated;
do $policy$
declare tbl text;
begin
 foreach tbl in array array['profiles','expert_applications','expert_slots','bookings','enrollments','lesson_progress']
 loop
  execute format('create policy active_accounts on public.%I as restrictive for select to authenticated using ((select eb_private.can_use_app()))',tbl);
 end loop;
end $policy$;

create function eb_private.member_call(route text, op text, payload jsonb)
 returns jsonb language plpgsql security definer set search_path='' as $$
declare item jsonb; actor uuid:=auth.uid();
begin
 if actor is null then raise exception 'sign_in'; end if;
 if not eb_private.can_use_app() then raise exception 'suspended'; end if;
 if route='practice' then return eb_private.practice_result(payload); end if;
 if route='field' then return eb_private.fw_records(op,payload); end if;
 if route='discussion' then
   if op='reply' and exists(select from eb_private.discussions d join eb_private.operators o
     on o.user_id in (d.learner,d.mentor) and o.access_level='suspended'
     where d.id=(payload->>'id')::uuid and actor in (d.learner,d.mentor)) then raise exception 'mentor_unavailable'; end if;
   return eb_private.discuss(op,payload);
 end if;
 if route is distinct from 'account' then raise exception 'invalid'; end if;
 if op='book' and exists(select from public.expert_slots s join eb_private.operators o
     on o.user_id=s.expert_id and o.access_level='suspended' where s.id=(payload->>'id')::uuid)
 then raise exception 'unavailable'; end if;
 if op in ('room','confirm') and exists(select from public.bookings b join eb_private.operators o
    on o.user_id in (b.expert_id,b.learner_id) and o.access_level='suspended'
    where b.id=(payload->>'id')::uuid and actor in (b.expert_id,b.learner_id))
 then raise exception 'unavailable'; end if;
 item:=eb_private.action(op,payload);
 if jsonb_typeof(item)='object' and item?'enrolled' then
  return item||jsonb_build_object('staff',eb_private.console_access());
 end if;
 return item;
end $$;
revoke all on function eb_private.member_call(text,text,jsonb),eb_private.action(text,jsonb),
 eb_private.practice_result(jsonb),eb_private.fw_records(text,jsonb),eb_private.discuss(text,jsonb)
 from public,anon,authenticated;
grant execute on function eb_private.member_call(text,text,jsonb) to authenticated;
create or replace function public.eb_action(op text,args jsonb default '{}') returns jsonb
 language sql security invoker set search_path='' as $$select eb_private.member_call('account',op,args)$$;
create or replace function public.eb_practice(payload jsonb default '{}') returns jsonb
 language sql security invoker set search_path='' as $$select eb_private.member_call('practice','',payload)$$;
create or replace function public.eb_fieldwise(op text,payload jsonb default '{}') returns jsonb
 language sql security invoker set search_path='' as $$select eb_private.member_call('field',op,payload)$$;
create or replace function public.eb_discuss(op text,payload jsonb default '{}') returns jsonb
 language sql security invoker set search_path='' as $$select eb_private.member_call('discussion',op,payload)$$;

-- Owner-only lists use a fixed page size, with an extra row for pagination.
-- No session identifiers, password data, lesson answers, chat text, private
-- booking subjects or inspection content are selected.
create function eb_private.console_read(section text, args jsonb)
 returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 page_no int:=coalesce((args->>'page')::int,0);
 label text:=coalesce(args->>'filter','all');
 q text:=lower(trim(coalesce(args->>'query','')));
 result jsonb;
 day0 date:=(now() at time zone 'Asia/Baghdad')::date;
begin
 if page_no not between 0 and 5000 or char_length(q)>80 then raise exception 'invalid'; end if;
 if section='overview' then
  return jsonb_build_object(
   'members',(select count(*) from public.profiles),
   'verified',(select count(*) from auth.users where email_confirmed_at is not null),
   'paused',(select count(*) from eb_private.operators where access_level='suspended'),
   'experts',(select count(*) from public.experts where is_approved and accepting_bookings),
   'pending',(select count(*) from public.expert_applications where status in ('submitted','reviewing')),
   'upcoming',(select count(*) from public.bookings b join public.expert_slots s on s.id=b.slot_id where b.status in ('requested','confirmed') and s.starts_at>now()),
   'completed',(select count(*) from public.bookings where status='completed'),
   'enrolled',(select count(distinct learner_id) from public.enrollments),
   'days',(select jsonb_agg(jsonb_build_object('date',day0-i,'count',(
      select count(*) from public.profiles p where (p.created_at at time zone 'Asia/Baghdad')::date=day0-i
     )) order by i desc) from generate_series(0,6) i),
   'courses',(select coalesce(jsonb_agg(to_jsonb(c) order by c.code),'[]') from (
      select a.code,a.title_ar,a.title_en,(select count(*) from public.enrollments e where e.course_id=a.id) as learners,
       (select count(*) from public.lessons l where l.course_id=a.id) as lessons
       from public.courses a where a.published and a.code is not null limit 30) c)
  );
 elsif section='members' then
   select coalesce(jsonb_agg(to_jsonb(rec) order by rec.created desc,rec.id),'[]') into result from (
    select p.id,p.full_name as name,p.created_at as created,u.email,u.email_confirmed_at is not null as verified,
     coalesce(o.access_level,'member') as role,coalesce(e.is_approved,false) as expert
    from public.profiles p join auth.users u on u.id=p.id
     left join eb_private.operators o on p.id=o.user_id left join public.experts e on p.id=e.user_id
    where (q='' or strpos(lower(p.full_name),q)>0 or strpos(lower(u.email),q)>0)
     and (label='all' or label=coalesce(o.access_level,'member') or (label='expert' and e.is_approved)
      or (label='unverified' and u.email_confirmed_at is null))
    order by p.created_at desc,p.id limit 21 offset page_no*20
   ) rec;
 elsif section='applications' then
   select coalesce(jsonb_agg(to_jsonb(rec) order by rec.created desc,rec.id),'[]') into result from (
    select a.id,p.full_name as name, a.status,a.category,a.qualifications,a.submitted_at as created,
      a.applicant_id=auth.uid() as own, u.email_confirmed_at is not null as verified,
      coalesce(o.access_level='suspended',false) as paused, e.accepting_bookings as listed
    from public.expert_applications a join public.profiles p on a.applicant_id=p.id
     join auth.users u on u.id=p.id left join eb_private.operators o on o.user_id=p.id
     left join public.experts e on e.user_id=p.id
    where (q='' or strpos(lower(p.full_name),q)>0 or strpos(a.category,q)>0)
     and (label='all' or label=a.status or (label='pending' and a.status in ('submitted','reviewing')))
    order by a.submitted_at desc,a.id limit 21 offset page_no*20
   ) rec;
 elsif section='bookings' then
   select coalesce(jsonb_agg(to_jsonb(rec) order by rec.start desc,rec.id),'[]') into result from (
    select b.id, p.full_name as learner,x.full_name as mentor,s.starts_at as start,s.ends_at as finish,
      b.status, s.private_slot as private, s.starts_at>now() and b.status in ('requested','confirmed') as cancellable
    from public.bookings b join public.expert_slots s on s.id=b.slot_id
      join public.profiles p on p.id=b.learner_id join public.profiles x on x.id=b.expert_id
    where (q='' or strpos(lower(p.full_name),q)>0 or strpos(lower(x.full_name),q)>0)
     and (label='all' or label=b.status or (label='upcoming' and b.status in ('requested','confirmed') and s.starts_at>now()))
    order by s.starts_at desc,b.id limit 21 offset page_no*20
   ) rec;
 elsif section='events' then
   select coalesce(jsonb_agg(to_jsonb(rec) order by rec.created desc,rec.id desc),'[]') into result from (
    select e.id,e.acted_at as created,e.operation,e.prior,e.outcome,e.target, coalesce(p.full_name,'—') as actor
     from eb_private.operator_events e left join public.profiles p on p.id=e.actor
    order by e.acted_at desc,e.id desc limit 21 offset page_no*20
   ) rec;
 else raise exception 'invalid';end if;
 return jsonb_build_object('rows',result-20,'more',jsonb_array_length(result)>20);
end $$;
revoke all on function eb_private.console_read(text,jsonb) from public,anon,authenticated;

create function eb_private.console(op text, args jsonb) returns jsonb
 language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); level_now text;
 item uuid; old_state text; new_state text; subject uuid;
 applicant public.expert_applications%rowtype; visit public.bookings%rowtype;
 display text; ar text; en text; confirmed boolean;
begin
 if actor is null or args is null or jsonb_typeof(args)<>'object' or octet_length(args::text)>5600
   or args->>'viewer' is distinct from actor::text then raise exception 'staff_only'; end if;
 level_now:=eb_private.console_access();
 if level_now is null or (level_now='reviewer' and op not in ('applications','review','approve','decline','reopen'))
 then raise exception 'staff_only'; end if;
 if op in ('overview','members','applications','bookings','events') then
  return eb_private.console_read(op,args);
 end if;
 if op is null or op not in ('suspend','resume','appoint','remove','review','approve','decline','reopen','hide','list','cancel')
 then raise exception 'invalid'; end if;
 -- Serialize rare moderation actions and recheck after waiting for a concurrent role change.
 perform pg_catalog.pg_advisory_xact_lock(238551219366::bigint);
 if eb_private.console_access() is distinct from level_now then raise exception 'staff_only'; end if;
 if coalesce(args->>'id','') !~ '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then raise exception 'invalid'; end if;
 item:=(args->>'id')::uuid;
 if op in ('suspend','resume','appoint','remove') then
  if item=actor then raise exception 'staff_only'; end if;
  select u.email_confirmed_at is not null and not u.is_anonymous into confirmed
   from auth.users u join public.profiles p on u.id=p.id where u.id=item and u.deleted_at is null for update of p;
  if not found then raise exception 'state';end if;
  old_state:=coalesce((select access_level from eb_private.operators where user_id=item),'member');
  if old_state is distinct from args->>'expected' then raise exception 'state'; end if;
  if op='suspend' and old_state='member' then
   new_state:='suspended';
   update public.experts set accepting_bookings=false where user_id=item;
  elsif op='resume' and old_state='suspended' then new_state:='member';
  elsif op='appoint' and old_state='member' and confirmed then new_state:='reviewer';
  elsif op='remove' and old_state='reviewer' then new_state:='member';
  else raise exception 'state'; end if;
  if new_state='member' then
   delete from eb_private.operators where user_id=item and access_level in ('reviewer','suspended');
  else
   insert into eb_private.operators(user_id,access_level) values(item,new_state);
  end if;
 elsif op='cancel' then
  select * into visit from public.bookings where id=item for update;
  if not found or visit.status not in ('requested','confirmed') or visit.status is distinct from args->>'expected'
    or visit.price_iqd<>0 or not exists(select from public.expert_slots s where s.id=visit.slot_id and s.starts_at>now())
   then raise exception 'state';end if;
  old_state:=visit.status; new_state:='cancelled';
  update public.bookings set status=new_state where id=item;
 else
  select * into applicant from public.expert_applications where id=item for update;
  if not found or applicant.status is distinct from args->>'expected' then raise exception 'state'; end if;
  subject:=applicant.applicant_id;
  if subject=actor then raise exception 'staff_only';end if;
  old_state:=applicant.status;
  if op in ('list','approve') and (exists(select from eb_private.operators where user_id=subject and access_level='suspended')
   or not exists(select from auth.users where id=subject and email_confirmed_at is not null and deleted_at is null
     and not is_anonymous and (banned_until is null or banned_until<now()))) then raise exception 'state';end if;
  if op='review' and old_state='submitted' then new_state:='reviewing';
  elsif op='decline' and old_state in ('submitted','reviewing') then new_state:='rejected';
  elsif op='reopen' and old_state='rejected' then new_state:='reviewing';
  elsif op='approve' and old_state='reviewing' then
   display:=btrim(args->>'display');ar:=btrim(args->>'ar');en:=btrim(args->>'en');
   if coalesce(length(display),0) not between 2 and 60 or coalesce(length(ar),0) not between 3 and 100
    or coalesce(length(en),0) not between 3 and 100 or (args->'consent') is distinct from 'true'::jsonb
    or concat(display,ar,en) ~ '[<>[:cntrl:]@]' then raise exception 'invalid';end if;
   new_state:='approved';
   insert into public.experts(user_id,category,display_name,headline_ar,headline_en,rate_iqd,is_approved,accepting_bookings)
    values(subject,applicant.category,display,ar,en,0,true,true)
   on conflict(user_id) do update set category=excluded.category,display_name=excluded.display_name,
    headline_ar=excluded.headline_ar,headline_en=excluded.headline_en,rate_iqd=0,is_approved=true,accepting_bookings=true;
  elsif op in ('list','hide') and old_state='approved' then
   update public.experts set accepting_bookings=(op='list') where user_id=subject and is_approved
    and accepting_bookings<>(op='list');
   if not found then raise exception 'state';end if;
   old_state:=case when op='list' then 'hidden' else 'listed' end;
   new_state:=case when op='list' then 'listed' else 'hidden' end;
  else raise exception 'state';end if;
  if op not in ('list','hide') then update public.expert_applications set status=new_state where id=item;end if;
 end if;
 insert into eb_private.operator_events(actor,operation,target,prior,outcome) values(actor,op,item,old_state,new_state);
 return jsonb_build_object('ok',true,'outcome',new_state);
end $$;
create function public.eb_console(op text,args jsonb default '{}') returns jsonb language sql security invoker set search_path=''
 as $$select eb_private.console(op,args)$$;
revoke all on function public.eb_console(text,jsonb),eb_private.console(text,jsonb) from public,anon,authenticated;
grant execute on function public.eb_console(text,jsonb),eb_private.console(text,jsonb) to authenticated;
notify pgrst,'reload schema';
