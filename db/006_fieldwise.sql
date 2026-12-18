-- Private reports. All ownership checks use the session identity, never a supplied user ID.
create table eb_private.fieldwise_reports(
 owner_id uuid not null references public.profiles(id) on delete cascade,
 report_id uuid not null,
 revision integer not null default 1 check(revision>0),
 modified_at timestamptz not null default now(),
 body jsonb not null check(jsonb_typeof(body)='object' and octet_length(body::text)<=18000),
 primary key(owner_id,report_id)
);
alter table eb_private.fieldwise_reports enable row level security;
revoke all on eb_private.fieldwise_reports from public,anon,authenticated;
create policy fw_rpc_only on eb_private.fieldwise_reports as restrictive for all to anon,authenticated using(false) with check(false);

create function eb_private.fw_records(op text, payload jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $fn$
declare
 me uuid:=auth.uid();
 rid uuid;
 rev integer;
 doc jsonb;
 result jsonb;
begin
 if me is null then raise exception 'sign_in'; end if;
 if payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>19000 then raise exception 'invalid'; end if;
 if op='list' then
  select coalesce(jsonb_agg(jsonb_build_object('id',report_id,'revision',revision,'modified',modified_at,
    'track',body->>'track','tag',left(body->>'tag',80),'status',body->>'status','date',body->>'date') order by modified_at desc),'[]'::jsonb)
  into result from eb_private.fieldwise_reports where owner_id=me;
  return result;
 end if;
 rid:=(payload->>'id')::uuid;
 if rid is null then raise exception 'invalid'; end if;
 if op='get' then
  select jsonb_build_object('id',report_id,'revision',revision,'body',body) into result
  from eb_private.fieldwise_reports where owner_id=me and report_id=rid;
  if result is null then raise exception 'unavailable'; end if;
  return result;
 end if;
 rev:=(payload->>'revision')::integer;
 if rev is null or rev<0 then raise exception 'invalid'; end if;
 if op='delete' then
  delete from eb_private.fieldwise_reports where owner_id=me and report_id=rid and revision=rev;
  if not found then raise exception 'stale_report'; end if;
  return '{"removed":true}'::jsonb;
 end if;
 doc:=payload->'body';
 if op is distinct from 'save' or doc is null or jsonb_typeof(doc)<>'object'
   or coalesce(doc->>'track','') not in ('protection','logic','loop','pump','power','commission')
   or coalesce(doc->>'status','') not in ('Draft','Completed') or length(coalesce(doc->>'tag','')) not between 1 and 80
   or length(coalesce(doc->>'date',''))<>10 or octet_length(doc::text)>18000 then raise exception 'invalid'; end if;
 if rev=0 then
   perform pg_advisory_xact_lock(hashtextextended(me::text,0));
   if (select count(*) from eb_private.fieldwise_reports where owner_id=me)>=100 then raise exception 'limit'; end if;
   insert into eb_private.fieldwise_reports(owner_id,report_id,body) values(me,rid,doc);
   return jsonb_build_object('revision',1);
 end if;
 update eb_private.fieldwise_reports set body=doc,revision=revision+1,modified_at=clock_timestamp()
 where owner_id=me and report_id=rid and revision=rev;
 if not found then raise exception 'stale_report'; end if;
 return jsonb_build_object('revision',rev+1);
end $fn$;
create function public.eb_fieldwise(op text,payload jsonb default '{}'::jsonb)
 returns jsonb language sql security invoker set search_path='' as $$
 select eb_private.fw_records(op,payload);
$$;
revoke all on function public.eb_fieldwise(text,jsonb),eb_private.fw_records(text,jsonb) from public,anon,authenticated;
grant execute on function public.eb_fieldwise(text,jsonb),eb_private.fw_records(text,jsonb) to authenticated;
