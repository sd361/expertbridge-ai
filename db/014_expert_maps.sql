-- Private, optional authoring workspace. No public publishing or changes to curricula.
create table eb_private.expert_maps(
 owner_id uuid not null references public.profiles(id) on delete cascade,
 map_id uuid not null,
 revision integer not null default 1 check(revision>0),
 modified_at timestamptz not null default now(),
 body jsonb not null check(jsonb_typeof(body)='object' and octet_length(body::text)<=26000),
 primary key(owner_id,map_id)
);
alter table eb_private.expert_maps enable row level security;
revoke all on eb_private.expert_maps from public,anon,authenticated;
create policy expert_maps_rpc_only on eb_private.expert_maps as restrictive for all to anon,authenticated using(false) with check(false);

create function eb_private.expert_map_records(op text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $fn$
declare me uuid:=auth.uid(); rid uuid; rev integer; doc jsonb; result jsonb; n jsonb; i integer:=0; p integer;
begin
 if me is null then raise exception 'sign_in'; end if;
 if not eb_private.can_use_app() then raise exception 'suspended'; end if;
 if not exists(select 1 from auth.users u join auth.sessions s on s.user_id=u.id
  where u.id=me and s.id::text=auth.jwt()->>'session_id' and (s.not_after is null or s.not_after>now())
  and u.email_confirmed_at is not null and u.deleted_at is null and not u.is_anonymous
  and (u.banned_until is null or u.banned_until<now())) then raise exception 'sign_in'; end if;
 if not (exists(select 1 from public.experts e where e.user_id=me and e.is_approved)
  or coalesce(eb_private.console_access(),'')='owner') then raise exception 'forbidden'; end if;
 if payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>30000 then raise exception 'invalid'; end if;
 if op='list' then
  select coalesce(jsonb_agg(jsonb_build_object('id',map_id,'revision',revision,'modified',modified_at,'title',body->>'title','count',jsonb_array_length(body->'nodes')) order by modified_at desc),'[]'::jsonb) into result
  from eb_private.expert_maps where owner_id=me; return result;
 end if;
 if coalesce(payload->>'id','') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then raise exception 'invalid'; end if;
 rid:=(payload->>'id')::uuid;
 if op='get' then
  select jsonb_build_object('id',map_id,'revision',revision,'body',body) into result from eb_private.expert_maps where owner_id=me and map_id=rid;
  if result is null then raise exception 'unavailable'; end if; return result;
 end if;
 if coalesce(payload->>'revision','') !~ '^[0-9]{1,9}$' then raise exception 'invalid'; end if; rev:=(payload->>'revision')::integer;
 if op='delete' then
  delete from eb_private.expert_maps where owner_id=me and map_id=rid and revision=rev;
  if not found then raise exception 'stale_report'; end if; return '{"removed":true}'::jsonb;
 end if;
 doc:=payload->'body';
 if op is distinct from 'save' or jsonb_typeof(doc) is distinct from 'object' or octet_length(doc::text)>26000
  or jsonb_typeof(doc->'title') is distinct from 'string' or length(btrim(doc->>'title')) not between 1 and 100
  or jsonb_typeof(doc->'description') is distinct from 'string' or length(doc->>'description')>1000
  or jsonb_typeof(doc->'nodes') is distinct from 'array' then raise exception 'invalid'; end if;
 if jsonb_array_length(doc->'nodes') not between 1 and 18 or (select count(*) from jsonb_object_keys(doc))<>3 then raise exception 'invalid'; end if;
 for n in select value from jsonb_array_elements(doc->'nodes') loop
  if jsonb_typeof(n) is distinct from 'object' or jsonb_typeof(n->'parent') is distinct from 'number'
   or coalesce(n->>'parent','') !~ '^(-1|[0-9]{1,2})$'
   or jsonb_typeof(n->'title') is distinct from 'string' or length(btrim(n->>'title')) not between 1 and 100
   or jsonb_typeof(n->'summary') is distinct from 'string' or length(btrim(n->>'summary')) not between 1 and 1000
   or jsonb_typeof(n->'url') is distinct from 'string' or length(n->>'url')>500
   or (n->>'url'<>'' and n->>'url' !~ '^https://[^[:space:]@/]+([/?#][^[:space:]]*)?$')
   or (select count(*) from jsonb_object_keys(n))<>4 then raise exception 'invalid'; end if;
  p:=(n->>'parent')::integer; if p<-1 or p>=i then raise exception 'invalid'; end if; i:=i+1;
 end loop;
 if rev=0 then
  perform pg_advisory_xact_lock(hashtextextended(me::text,14));
  if (select count(*) from eb_private.expert_maps where owner_id=me)>=40 then raise exception 'limit'; end if;
  insert into eb_private.expert_maps(owner_id,map_id,body) values(me,rid,doc); return jsonb_build_object('revision',1);
 end if;
 update eb_private.expert_maps set body=doc,revision=revision+1,modified_at=clock_timestamp() where owner_id=me and map_id=rid and revision=rev;
 if not found then raise exception 'stale_report'; end if; return jsonb_build_object('revision',rev+1);
end $fn$;
create function public.eb_expert_maps(op text,payload jsonb default '{}'::jsonb) returns jsonb
language sql security invoker set search_path='' as $$ select eb_private.expert_map_records(op,payload); $$;
revoke all on function public.eb_expert_maps(text,jsonb),eb_private.expert_map_records(text,jsonb) from public,anon,authenticated;
grant execute on function public.eb_expert_maps(text,jsonb),eb_private.expert_map_records(text,jsonb) to authenticated;
