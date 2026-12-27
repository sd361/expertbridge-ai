-- Metadata-only release management; never changes authentication or auto-installs binaries.
create table eb_private.app_releases(
 platform text primary key check(platform in ('android','ios','windows','macos','linux','web')),
 version text not null check(version ~ '^[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,4}$'),
 stage text not null check(stage in ('draft','preview','stable')),
 download_url text not null default '' check(length(download_url)<=300 and (download_url='' or download_url ~ '^https://github\.com/sd361/expertbridge-ai/(actions/runs/[0-9]+(/artifacts/[0-9]+)?|releases/download/[A-Za-z0-9._-]+/[A-Za-z0-9._-]+)$')),
 notes_ar text not null default '' check(length(notes_ar)<=300),
 notes_en text not null default '' check(length(notes_en)<=300),
 changed_at timestamptz not null default clock_timestamp(),
 check(stage='draft' or download_url<>'')
);
insert into eb_private.app_releases(platform,version,stage) values
 ('android','0.9.1','draft'),('ios','0.9.1','draft'),('windows','0.9.1','draft'),('macos','0.9.1','draft'),('linux','0.9.1','draft'),('web','0.9.1','draft');
alter table eb_private.app_releases enable row level security;
revoke all on eb_private.app_releases from public,anon,authenticated;
create function eb_private.release_console(op text,args jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or args is null or jsonb_typeof(args)<>'object' or octet_length(args::text)>5000
 or args->>'viewer' is distinct from actor::text or eb_private.console_access() is distinct from 'owner' then raise exception 'staff_only'; end if;
 if op='releases' then return jsonb_build_object('rows',(select jsonb_agg(to_jsonb(x) order by platform) from eb_private.app_releases x));end if;
 if op is distinct from 'save_release' then raise exception 'invalid';end if;
 perform pg_catalog.pg_advisory_xact_lock(238551219366::bigint);
 if eb_private.console_access() is distinct from 'owner' then raise exception 'staff_only';end if;
 update eb_private.app_releases set version=args->>'version',stage=args->>'stage',download_url=args->>'download_url',notes_ar=args->>'notes_ar',notes_en=args->>'notes_en',changed_at=clock_timestamp() where platform=args->>'platform';
 if not found then raise exception 'invalid';end if;
 insert into eb_private.operator_events(actor,operation,target,outcome) values(actor,'save_release',actor,'saved');
 return jsonb_build_object('ok',true);
end $$;
revoke all on function eb_private.release_console(text,jsonb) from public,anon,authenticated;
grant execute on function eb_private.release_console(text,jsonb) to authenticated;
create or replace function public.eb_console(op text,args jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$
 select case when op in ('releases','save_release') then eb_private.release_console(op,args)
 when op in ('infrastructure','save_infra','rollback_infra','backup_infra','restore_infra') then eb_private.infra_console(op,args)
 when op in ('content','ai','subscriptions','analytics','settings','save_content','save_ai','save_settings','save_plan','assign_plan') then eb_private.platform_console(op,args)
 else eb_private.console(op,args) end
$$;
-- Fixed public projection of owner-published release metadata; no private app records.
create function public.eb_app_releases() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('rows',coalesce(jsonb_agg(to_jsonb(x) order by platform),'[]'::jsonb)) from eb_private.app_releases x where stage in ('preview','stable')
$$;
revoke all on function public.eb_app_releases() from public,anon,authenticated;
grant execute on function public.eb_app_releases() to anon,authenticated;
notify pgrst,'reload schema';
