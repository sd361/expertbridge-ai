-- Additive owner console. Existing accounts, moderation, bookings and learning data are unchanged.
create table eb_private.platform_config (
 id boolean primary key default true check(id),
 cloud_ai boolean not null default true,
 personal_ai boolean not null default true,
 daily_limit integer not null default 30 check(daily_limit between 1 and 1000),
 announcement_ar text not null default '' check(length(announcement_ar)<=500),
 announcement_en text not null default '' check(length(announcement_en)<=500)
);
insert into eb_private.platform_config default values;
create table eb_private.platform_content (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('guide','course','quiz')),
 category text not null check(category in ('construction','commissioning','operation','management')),
 title_ar text not null check(length(title_ar) between 1 and 120),
 title_en text not null check(length(title_en) between 1 and 120),
 body_ar text not null check(length(body_ar) between 1 and 4000),
 body_en text not null check(length(body_en) between 1 and 4000),
 published boolean not null default false,
 updated_at timestamptz not null default now()
);
create table eb_private.platform_plans (
 code text primary key check(code in ('free','pro','team')),
 price_iqd integer not null default 0 check(price_iqd between 0 and 100000000),
 available boolean not null default false
);
insert into eb_private.platform_plans values('free',0,true),('pro',0,false),('team',0,false);
create table eb_private.platform_subscriptions (
 user_id uuid primary key references auth.users(id) on delete cascade,
 plan text not null references eb_private.platform_plans(code),
 updated_at timestamptz not null default now()
);
create table eb_private.platform_ai_usage (
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 engine text not null check(engine in ('openai','router')),
 requests integer not null check(requests>0),
 primary key(user_id,day,engine)
);
alter table eb_private.platform_config enable row level security;
alter table eb_private.platform_content enable row level security;
alter table eb_private.platform_plans enable row level security;
alter table eb_private.platform_subscriptions enable row level security;
alter table eb_private.platform_ai_usage enable row level security;
revoke all on eb_private.platform_config,eb_private.platform_content,eb_private.platform_plans,eb_private.platform_subscriptions,eb_private.platform_ai_usage from public,anon,authenticated;

create function eb_private.platform_console(op text,args jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item uuid; cfg eb_private.platform_config%rowtype; result jsonb;
begin
 if actor is null or args is null or jsonb_typeof(args)<>'object' or octet_length(args::text)>40000
 or args->>'viewer' is distinct from actor::text or eb_private.console_access() is distinct from 'owner' then raise exception 'staff_only'; end if;
 if op='content' then
  return jsonb_build_object('rows',(select coalesce(jsonb_agg(to_jsonb(c) order by c.updated_at desc),'[]') from
   (select * from eb_private.platform_content order by updated_at desc,id offset greatest(0,least(5000,coalesce((args->>'page')::int,0)))*20 limit 21)c));
 elsif op='ai' then
  return jsonb_build_object('config',(select to_jsonb(c)-'id' from eb_private.platform_config c),
    'today',(select coalesce(sum(requests),0) from eb_private.platform_ai_usage where day=(now() at time zone 'Asia/Baghdad')::date),
    'engines',(select coalesce(jsonb_object_agg(engine,n),'{}') from (select engine,sum(requests) n from eb_private.platform_ai_usage group by engine)x));
 elsif op='subscriptions' then
  return jsonb_build_object('plans',(select jsonb_agg(to_jsonb(p) order by code) from eb_private.platform_plans p),
   'assigned',(select coalesce(jsonb_object_agg(plan,n),'{}') from (select plan,count(*) n from eb_private.platform_subscriptions group by plan)x));
 elsif op='analytics' then
  return eb_private.console_read('overview',args)||jsonb_build_object(
   'lesson_records',(select count(*) from public.lesson_progress),'inspections',(select count(*) from eb_private.fieldwise_reports),
   'practice_records',(select count(*) from eb_private.practice_results),'discussions',(select count(*) from eb_private.discussions),
   'content',(select count(*) from eb_private.platform_content where published),
   'ai_requests',(select coalesce(sum(requests),0) from eb_private.platform_ai_usage),
   'daily_ai',(select coalesce(jsonb_agg(jsonb_build_object('date',d,'count',n) order by d),'[]') from
    (select day d,sum(requests) n from eb_private.platform_ai_usage where day>=(now() at time zone 'Asia/Baghdad')::date-29 group by day)x));
 elsif op='settings' then
  return jsonb_build_object('config',(select to_jsonb(c)-'id' from eb_private.platform_config c));
 end if;
 perform pg_catalog.pg_advisory_xact_lock(238551219366::bigint);
 if eb_private.console_access() is distinct from 'owner' then raise exception 'staff_only'; end if;
 item:=actor;
 if op='save_content' then
  if args->>'id' is not null then
   item:=(args->>'id')::uuid;
   update eb_private.platform_content set kind=args->>'kind',category=args->>'category',title_ar=args->>'title_ar',title_en=args->>'title_en',
    body_ar=args->>'body_ar',body_en=args->>'body_en',published=(args->>'published')::boolean,updated_at=now() where id=item;
   if not found then raise exception 'state'; end if;
  else
   insert into eb_private.platform_content(kind,category,title_ar,title_en,body_ar,body_en,published)
    values(args->>'kind',args->>'category',args->>'title_ar',args->>'title_en',args->>'body_ar',args->>'body_en',(args->>'published')::boolean) returning id into item;
  end if;
 elsif op='save_ai' then
  update eb_private.platform_config set cloud_ai=(args->>'cloud_ai')::boolean,personal_ai=(args->>'personal_ai')::boolean,daily_limit=(args->>'daily_limit')::int;
 elsif op='save_settings' then
  update eb_private.platform_config set announcement_ar=args->>'announcement_ar',announcement_en=args->>'announcement_en';
 elsif op='save_plan' then
  if args->>'code'='free' and ((args->>'price_iqd')::int<>0 or (args->>'available')::boolean is distinct from true) then raise exception 'invalid'; end if;
  update eb_private.platform_plans set price_iqd=(args->>'price_iqd')::int,available=(args->>'available')::boolean where code=args->>'code';
  if not found then raise exception 'invalid'; end if;
 elsif op='assign_plan' then
  item:=(args->>'id')::uuid;
  if not exists(select 1 from public.profiles where id=item) or not exists(select 1 from eb_private.platform_plans where code=args->>'code' and available) then raise exception 'invalid'; end if;
  insert into eb_private.platform_subscriptions(user_id,plan) values(item,args->>'code') on conflict(user_id) do update set plan=excluded.plan,updated_at=now();
 else raise exception 'invalid'; end if;
 insert into eb_private.operator_events(actor,operation,target,outcome) values(actor,op,item,'saved');
 return jsonb_build_object('ok',true);
end $$;
revoke all on function eb_private.platform_console(text,jsonb) from public,anon,authenticated;
grant execute on function eb_private.platform_console(text,jsonb) to authenticated;
create or replace function public.eb_console(op text,args jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$
 select case when op in ('content','ai','subscriptions','analytics','settings','save_content','save_ai','save_settings','save_plan','assign_plan')
 then eb_private.platform_console(op,args) else eb_private.console(op,args) end
$$;
-- Public projection: published material and banner only. No draft, user, audit or billing information.
create function eb_private.platform_resources() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('announcement',(select jsonb_build_object('ar',announcement_ar,'en',announcement_en) from eb_private.platform_config),
 'rows',(select coalesce(jsonb_agg(to_jsonb(c) order by c.updated_at desc),'[]') from
 (select id,kind,category,title_ar,title_en,body_ar,body_en,updated_at from eb_private.platform_content where published order by updated_at desc,id limit 100)c))
$$;
revoke all on function eb_private.platform_resources() from public,anon,authenticated;
grant execute on function eb_private.platform_resources() to anon,authenticated;
create function public.eb_resources() returns jsonb language sql stable security invoker set search_path='' as $$select eb_private.platform_resources()$$;
revoke all on function public.eb_resources() from public,anon,authenticated;
grant execute on function public.eb_resources() to anon,authenticated;
-- Atomically reserve a real provider request, without storing chat content or API keys.
create function eb_private.platform_ai(engine_name text) returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'Asia/Baghdad')::date; cfg eb_private.platform_config%rowtype;
begin
 if uid is null or not eb_private.can_use_app() or engine_name not in ('openai','router') then raise exception 'forbidden'; end if;
 if not exists(select 1 from auth.sessions s join auth.users u on u.id=s.user_id where s.user_id=uid and s.id=(auth.jwt()->>'session_id')::uuid and (s.not_after is null or s.not_after>now()) and u.email_confirmed_at is not null and u.deleted_at is null and not u.is_anonymous and (u.banned_until is null or u.banned_until<now())) then raise exception 'sign_in'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,881));
 select * into cfg from eb_private.platform_config;
 if (engine_name='router' and not cfg.personal_ai) or (engine_name='openai' and not cfg.cloud_ai) then raise exception 'coach_off';end if;
 if (select coalesce(sum(requests),0) from eb_private.platform_ai_usage where user_id=uid and day=d)>=cfg.daily_limit then raise exception 'limit';end if;
 insert into eb_private.platform_ai_usage values(uid,d,engine_name,1) on conflict(user_id,day,engine) do update set requests=eb_private.platform_ai_usage.requests+1;
 return true;
end $$;
revoke all on function eb_private.platform_ai(text) from public,anon,authenticated;
grant execute on function eb_private.platform_ai(text) to authenticated;
create function public.eb_ai_reserve(engine_name text) returns boolean language sql security invoker set search_path='' as $$select eb_private.platform_ai(engine_name)$$;
revoke all on function public.eb_ai_reserve(text) from public,anon,authenticated;
grant execute on function public.eb_ai_reserve(text) to authenticated;
notify pgrst,'reload schema';
