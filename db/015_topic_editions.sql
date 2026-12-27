create table eb_private.topic_editions(
 topic text not null, lang text not null check(lang in ('ar','en')), rev int not null,
 state text not null check(state in ('draft','published','hidden','archived','original')),
 doc jsonb not null, author uuid not null, edited timestamptz not null default now(),
 primary key(topic,lang,rev));
alter table eb_private.topic_editions enable row level security;
revoke all on eb_private.topic_editions from public,anon,authenticated;
create function public.eb_topic_feed() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',topic,'lang',lang,'state',state,'rev',rev,'doc',case when state='published' then doc end)),'[]'::jsonb)
 from (select distinct on(topic,lang) * from eb_private.topic_editions where state<>'draft' order by topic,lang,rev desc) q where state<>'original'
$$;
create function eb_private.edit_topic_record(payload jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare k text:=payload->>'id'; l text:=payload->>'lang'; mode text:=payload->>'op'; d jsonb:=payload->'doc'; v int; r jsonb;
begin
 if eb_private.console_access() is distinct from 'owner' or not eb_private.can_use_app() then raise exception 'staff_only'; end if;
 if mode='list' then
 select coalesce(jsonb_agg(jsonb_build_object('id',topic,'lang',lang,'rev',rev,'state',state,'title',doc->>'title')),'[]'::jsonb) into r from (select distinct on(topic,lang) * from eb_private.topic_editions order by topic,lang,rev desc) q;return r;end if;
 if coalesce(k,'') !~ '^[a-z0-9-]{2,95}$' or coalesce(l,'') not in ('ar','en') then raise exception 'invalid';end if;
 if mode='read' then
 return jsonb_build_object('history',(select coalesce(jsonb_agg(jsonb_build_object('rev',rev,'state',state,'edited',edited) order by rev desc),'[]'::jsonb) from eb_private.topic_editions where topic=k and lang=l),
 'doc',(select doc from eb_private.topic_editions where topic=k and lang=l and (payload->>'version' is null or rev=(payload->>'version')::int) order by rev desc limit 1));end if;
 if coalesce(mode,'') not in ('draft','published','hidden','archived','original') or jsonb_typeof(d) is distinct from 'object' or octet_length(d::text)>60000 then raise exception 'invalid';end if;
 perform pg_advisory_xact_lock(hashtext(k),hashtext(l));
 select coalesce(max(rev),0) into v from eb_private.topic_editions where topic=k and lang=l;
 if (payload->>'rev')::int is distinct from v then raise exception 'stale_report'; end if;
 if mode='published' and (length(trim(coalesce(d->>'title','')))=0 or jsonb_typeof(d->'nodes') is distinct from 'array' or jsonb_array_length(d->'nodes') not between 1 and 24) then raise exception 'invalid';end if;
 insert into eb_private.topic_editions values(k,l,v+1,mode,d,auth.uid(),clock_timestamp());
 return jsonb_build_object('rev',v+1);
end $$;
create function public.eb_topic_edit(payload jsonb) returns jsonb language sql security invoker set search_path='' as $$ select eb_private.edit_topic_record(payload); $$;
revoke all on function eb_private.edit_topic_record(jsonb) from public,anon,authenticated;
grant execute on function eb_private.edit_topic_record(jsonb) to authenticated;
revoke all on function public.eb_topic_feed(),public.eb_topic_edit(jsonb) from public,anon,authenticated;
grant execute on function public.eb_topic_feed() to anon,authenticated;
grant execute on function public.eb_topic_edit(jsonb) to authenticated;
