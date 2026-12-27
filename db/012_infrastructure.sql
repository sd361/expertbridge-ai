-- Owner-only infrastructure planning and configuration recovery; never stores keys or switches production routing.
create table eb_private.infra_drafts(
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default clock_timestamp(),
 db_ref text not null check(db_ref ~ '^[a-z0-9]{20}$' or db_ref=''),
 hosting text not null check(hosting in ('render','railway','vps','aws','gcp')),
 host text not null check(length(host)<=100 and host ~ '^[a-z0-9.-]*$')
);
create table eb_private.infra_snapshots(
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default clock_timestamp(),
 config jsonb not null,
 plans jsonb not null
);
alter table eb_private.infra_drafts enable row level security;
alter table eb_private.infra_snapshots enable row level security;
revoke all on eb_private.infra_drafts,eb_private.infra_snapshots from public,anon,authenticated;

create function eb_private.infra_console(op text,args jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item uuid; old_d eb_private.infra_drafts%rowtype; snap eb_private.infra_snapshots%rowtype; c jsonb; p jsonb;
begin
 if actor is null or args is null or jsonb_typeof(args)<>'object' or octet_length(args::text)>2000
 or args->>'viewer' is distinct from actor::text or eb_private.console_access() is distinct from 'owner' then raise exception 'staff_only'; end if;
 if op='infrastructure' then
  return jsonb_build_object('drafts',(select coalesce(jsonb_agg(to_jsonb(x) order by created_at desc),'[]') from (select * from eb_private.infra_drafts order by created_at desc,id limit 20)x),
    'snapshots',(select coalesce(jsonb_agg(to_jsonb(x) order by created_at desc),'[]') from (select id,created_at from eb_private.infra_snapshots order by created_at desc,id limit 20)x),
    'inventory',jsonb_build_object('accounts',(select count(*) from auth.users),'owners',(select count(*) from eb_private.operators where access_level='owner'),'courses',(select count(*) from public.courses),'content',(select count(*) from eb_private.platform_content),'reports',(select count(*) from eb_private.fieldwise_reports),'bookings',(select count(*) from public.bookings)));
 end if;
 perform pg_catalog.pg_advisory_xact_lock(238551219366::bigint);
 if eb_private.console_access() is distinct from 'owner' then raise exception 'staff_only';end if;
 if op='save_infra' then
  insert into eb_private.infra_drafts(db_ref,hosting,host) values(args->>'db_ref',args->>'hosting',args->>'host') returning id into item;
 elsif op='rollback_infra' then
  select * into old_d from eb_private.infra_drafts where id=(args->>'id')::uuid;
  if not found then raise exception 'state'; end if;
  insert into eb_private.infra_drafts(db_ref,hosting,host) values(old_d.db_ref,old_d.hosting,old_d.host) returning id into item;
 elsif op in ('backup_infra','restore_infra') then
  if op='restore_infra' then
   if args->>'confirm' is distinct from 'RESTORE' then raise exception 'invalid';end if;
   select * into snap from eb_private.infra_snapshots where id=(args->>'id')::uuid;
   if not found then raise exception 'state';end if;
  end if;
  select to_jsonb(x)-'id' into c from eb_private.platform_config x;
  select jsonb_agg(to_jsonb(x) order by x.code) into p from eb_private.platform_plans x;
  insert into eb_private.infra_snapshots(config,plans) values(c,p) returning id into item;
  if op='restore_infra' then
   update eb_private.platform_config set cloud_ai=(snap.config->>'cloud_ai')::boolean,personal_ai=(snap.config->>'personal_ai')::boolean,
    daily_limit=(snap.config->>'daily_limit')::integer,announcement_ar=snap.config->>'announcement_ar',announcement_en=snap.config->>'announcement_en';
   update eb_private.platform_plans x set price_iqd=(r->>'price_iqd')::integer,available=(r->>'available')::boolean
    from jsonb_array_elements(snap.plans) r where x.code=r->>'code';
  end if;
 else raise exception 'invalid';end if;
 insert into eb_private.operator_events(actor,operation,target,outcome) values(actor,op,item,'saved');
 return jsonb_build_object('ok',true,'id',item);
end $$;
revoke all on function eb_private.infra_console(text,jsonb) from public,anon,authenticated;
grant execute on function eb_private.infra_console(text,jsonb) to authenticated;
create or replace function public.eb_console(op text,args jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$
 select case when op in ('infrastructure','save_infra','rollback_infra','backup_infra','restore_infra') then eb_private.infra_console(op,args)
 when op in ('content','ai','subscriptions','analytics','settings','save_content','save_ai','save_settings','save_plan','assign_plan')
 then eb_private.platform_console(op,args) else eb_private.console(op,args) end
$$;
notify pgrst,'reload schema';
