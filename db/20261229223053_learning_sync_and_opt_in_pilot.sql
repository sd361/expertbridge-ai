-- Additive learning records. Keep learner data out of administrative and public views.
create table eb_private.study_items(
 learner uuid not null references public.profiles(id) on delete cascade,
 topic text not null check(topic ~ '^[a-z0-9][a-z0-9-]{0,149}$'),
 rev integer not null check(rev>0),
 steps integer not null check(steps between 0 and 500),
 studied bigint not null check(studied between 0 and 9999999999999),
 note text not null check(char_length(note)<=2000),
 pin boolean not null,
 edited bigint not null check(edited between 0 and 9999999999999),
 primary key(learner,topic)
);
create table eb_private.study_pilot(
 learner uuid primary key references public.profiles(id) on delete cascade,
 joined_at timestamptz not null default now(),
 pathway text not null check(pathway in ('pms','protection','turbine','contracts','construction')),
 interest text not null check(interest in ('basic','pro','team','session')),
 score int check(score between 1 and 5),
 feedback text not null default '' check(char_length(feedback)<=500),
 device text not null check(device in ('ios','android','desktop','other')),
 experience text not null check(experience in ('new','opened','install','access','exercise','complete')),
 contact boolean not null default false,
 modified timestamptz not null default now()
);
alter table eb_private.study_items enable row level security;
alter table eb_private.study_pilot enable row level security;
revoke all on eb_private.study_items,eb_private.study_pilot from public,anon,authenticated;
create policy study_rpc_only on eb_private.study_items as restrictive for all to anon,authenticated using(false) with check(false);
create policy pilot_rpc_only on eb_private.study_pilot as restrictive for all to anon,authenticated using(false) with check(false);

create function eb_private.study_service(op text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $fn$
declare me uuid:=auth.uid(); r jsonb; result jsonb:='[]'; seq int; who text; m jsonb;
begin
 if me is null or not exists(select 1 from auth.users u join auth.sessions s on s.user_id=u.id
  where u.id=me and s.id::text=auth.jwt()->>'session_id' and (s.not_after is null or s.not_after>now())
  and u.email_confirmed_at is not null and u.deleted_at is null and not u.is_anonymous
  and (u.banned_until is null or u.banned_until<now())) then raise exception 'sign_in'; end if;
 if not eb_private.can_use_app() then raise exception 'suspended'; end if;
 if payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>60000 then raise exception 'invalid'; end if;
 if op='read' then
  return jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(a)-'learner' order by topic) from eb_private.study_items a where learner=me),'[]'));
 elsif op='write' then
  if jsonb_typeof(payload->'rows') is distinct from 'array' or jsonb_array_length(payload->'rows') not between 1 and 6 then raise exception 'invalid'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text,18));
  for r in select value from jsonb_array_elements(payload->'rows') loop
   if jsonb_typeof(r)<>'object' or not (r ?& array['topic','rev','steps','studied','note','pin','edited'])
    or jsonb_typeof(r->'note')<>'string' or jsonb_typeof(r->'pin')<>'boolean'
    or jsonb_typeof(r->'topic')<>'string' or coalesce(r->>'rev','')!~'^[0-9]{1,9}$'
    or coalesce(r->>'steps','')!~'^[0-9]{1,3}$' or coalesce(r->>'studied','')!~'^[0-9]{1,13}$'
    or coalesce(r->>'edited','')!~'^[0-9]{1,13}$' then raise exception 'invalid'; end if;
   who:=r->>'topic'; seq:=(r->>'rev')::int;
   if seq=0 then
    if (select count(*) from eb_private.study_items where learner=me)>=900 then raise exception 'limit';end if;
    insert into eb_private.study_items values(me,who,1,(r->>'steps')::int,(r->>'studied')::bigint,r->>'note',(r->>'pin')::boolean,(r->>'edited')::bigint)
     on conflict do nothing;
   else
    update eb_private.study_items set rev=rev+1,steps=(r->>'steps')::int,studied=(r->>'studied')::bigint,note=r->>'note',pin=(r->>'pin')::boolean,edited=(r->>'edited')::bigint
     where learner=me and topic=who and rev=seq;
   end if;
   if not found then raise exception 'stale_report';end if;
   result:=result||jsonb_build_array(jsonb_build_object('topic',who,'rev',seq+1));
  end loop;
  return jsonb_build_object('rows',result);
 elsif op='pilot-summary' then
  if eb_private.console_access() is distinct from 'owner' then raise exception 'staff_only';end if;
  return jsonb_build_object('rows',coalesce((select jsonb_agg(jsonb_build_object(
    'pathway',a.pathway,'interest',a.interest,'device',a.device,'experience',a.experience,'score',a.score,'feedback',a.feedback,
    'contact',case when a.contact then u.email else null end,'date',a.modified) order by a.modified desc)
    from eb_private.study_pilot a join auth.users u on u.id=a.learner),'[]'));
 elsif op='join' then
  perform pg_advisory_xact_lock(82305013);
  if not exists(select 1 from eb_private.study_pilot where learner=me) and (select count(*) from eb_private.study_pilot)>=20 then raise exception 'limit'; end if;
  if jsonb_typeof(payload->'contact') is distinct from 'boolean' or jsonb_typeof(payload->'feedback') is distinct from 'string' then raise exception 'invalid';end if;
  insert into eb_private.study_pilot(learner,pathway,interest,score,feedback,device,experience,contact)
    values(me,payload->>'pathway',payload->>'interest',nullif(payload->>'score','0')::int,payload->>'feedback',payload->>'device',payload->>'experience',(payload->>'contact')::boolean)
    on conflict(learner) do update set pathway=excluded.pathway,interest=excluded.interest,score=excluded.score,feedback=excluded.feedback,device=excluded.device,experience=excluded.experience,contact=excluded.contact,modified=now();
 elsif op='leave' then
  delete from eb_private.study_pilot where learner=me;
 elsif op<>'pilot' or op is null then raise exception 'invalid';
 end if;
 select to_jsonb(a)-'learner' into m from eb_private.study_pilot a where learner=me;
 return jsonb_build_object('entry',m,'seats',greatest(0,20-(select count(*)::int from eb_private.study_pilot)),
 'plans',coalesce((select jsonb_agg(jsonb_build_object('code',code,'price',price_iqd)) from eb_private.platform_plans where available and code in ('pro','team') and price_iqd>0),'[]'));
end $fn$;
create function public.eb_study(op text,payload jsonb default '{}'::jsonb) returns jsonb
language sql security invoker set search_path='' as $$ select eb_private.study_service(op,payload); $$;
revoke all on function public.eb_study(text,jsonb),eb_private.study_service(text,jsonb) from public,anon,authenticated;
grant execute on function public.eb_study(text,jsonb),eb_private.study_service(text,jsonb) to authenticated;

