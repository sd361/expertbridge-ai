-- One learner, one named expert. No public queue, no guest access, no link to inspection records.
create table eb_private.discussions(
 id uuid primary key default gen_random_uuid(),
 learner uuid not null references public.profiles(id) on delete cascade,
 mentor uuid not null references public.experts(user_id) on delete cascade,
 area text not null,
 source_kind text not null,
 variant int not null check(variant between 0 and 3),
 messages jsonb not null check(jsonb_typeof(messages)='array' and jsonb_array_length(messages) between 1 and 80),
 updated_at timestamptz not null default now(),
 closed boolean not null default false,
 check(learner<>mentor)
);
create index fw_questions_learner on eb_private.discussions(learner,updated_at desc);
create index fw_questions_mentor on eb_private.discussions(mentor,updated_at desc);
alter table eb_private.discussions enable row level security;
revoke all on eb_private.discussions from public,anon,authenticated;
create policy discussion_rpc_only on eb_private.discussions as restrictive for all to anon,authenticated using(false) with check(false);

create function eb_private.discuss(op text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $f$
declare
 me uuid:=auth.uid();
 thread eb_private.discussions%rowtype;
 entry jsonb;
 content text;
 area_name text;
 target_id uuid;
 topic_id text;
 source text;
 variant_id integer;
 result jsonb;
begin
 if me is null then raise exception 'sign_in'; end if;
 if payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>5200 then raise exception 'invalid'; end if;
 if op='list' then
  select coalesce(jsonb_agg(to_jsonb(rec) order by rec.updated desc),'[]'::jsonb) into result from (
   select d.id,d.area,d.source_kind as kind,d.variant,d.closed,d.updated_at as updated,
    me=d.learner as learner, jsonb_array_length(d.messages) as total,
    (d.messages->-1->>'sender')::uuid=me as mine,
    case when me=d.learner then e.display_name else p.full_name end as other
    from eb_private.discussions d join public.experts e on e.user_id=d.mentor
    join public.profiles p on p.id=d.learner where d.learner=me or (d.mentor=me and e.is_approved)
    order by d.updated_at desc limit 100
  ) rec;
  return result;
 end if;
 if op in ('start','reply') then
  content:=trim(payload->>'text');
  if coalesce(jsonb_typeof(payload->'text'),'')<>'string' or length(coalesce(content,'')) not between 1 and 800
    or coalesce(payload->>'nonce','')='' then raise exception 'invalid'; end if;
  entry:=jsonb_build_object('sender',me,'text',content,'nonce',(payload->>'nonce')::uuid,'at',clock_timestamp());
 end if;
 if op='start' then
  area_name:=payload->>'area';source:=payload->>'kind';variant_id:=(payload->>'variant')::int;
  target_id:=(payload->>'mentor')::uuid;
  if coalesce(area_name,'') not in ('protection','logic','pump','power','commission','loop','sql','bids','english')
    or coalesce(source,'') not in ('lesson','lab','field','report','topic')
    or variant_id is null or variant_id not between 0 and 3
    or (source='lesson' and (area_name not in ('loop','sql','bids','english') or variant_id>2))
    or me=target_id or length(content)<3 then raise exception 'invalid'; end if;
  topic_id:=case area_name when 'loop' then 'electrical' when 'sql' then 'software' when 'bids' then 'contracts' else area_name end;
  if not exists(select 1 from public.experts e where e.user_id=target_id and e.category=topic_id and e.is_approved and e.accepting_bookings and e.rate_iqd=0) then raise exception 'mentor_unavailable'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text,1));
  select * into thread from eb_private.discussions d where d.learner=me and d.messages->0->>'nonce'=entry->>'nonce';
  if found then return jsonb_build_object('id',thread.id); end if;
  if (select count(*) from eb_private.discussions where learner=me and not closed)>=25
   or (select count(*) from eb_private.discussions where learner=me and updated_at>now()-interval '1 day')>=15 then raise exception 'limit'; end if;
  insert into eb_private.discussions(learner,mentor,area,source_kind,variant,messages)
  values(me,target_id,area_name,source,variant_id,jsonb_build_array(entry)) returning id into thread.id;
  return jsonb_build_object('id',thread.id);
 end if;
 if op is null or op not in ('read','reply','close') then raise exception 'invalid'; end if;
 select d.* into thread from eb_private.discussions d join public.experts e on e.user_id=d.mentor
  where d.id=(payload->>'id')::uuid and (d.learner=me or (d.mentor=me and e.is_approved)) for update of d;
 if not found then raise exception 'forbidden';end if;
 if op='close' then
  update eb_private.discussions set closed=true where id=thread.id;
  return jsonb_build_object('closed',true);
 elsif op='reply' then
  if thread.closed then raise exception 'state'; end if;
  if not exists(select 1 from public.experts where user_id=thread.mentor and is_approved) then raise exception 'mentor_unavailable'; end if;
  if not exists(select 1 from jsonb_array_elements(thread.messages) e where e->>'sender'=me::text and e->>'nonce'=entry->>'nonce') then
   if jsonb_array_length(thread.messages)>=80 then raise exception 'limit';end if;
   thread.messages:=thread.messages||jsonb_build_array(entry);
   update eb_private.discussions set messages=thread.messages,updated_at=clock_timestamp() where id=thread.id;
  end if;
 end if;
 select jsonb_build_object('id',thread.id,'area',thread.area,'kind',thread.source_kind,'variant',thread.variant,'closed',thread.closed,
   'mentor',case when thread.learner=me then thread.mentor end,'other',case when thread.learner=me then e.display_name else p.full_name end,
   'active',e.is_approved,
   'messages',(select jsonb_agg(jsonb_build_object('mine',m->>'sender'=me::text,'text',m->>'text','at',m->>'at') order by pos)
     from jsonb_array_elements(thread.messages) with ordinality as a(m,pos)))
   into result from public.experts e join public.profiles p on p.id=thread.learner where e.user_id=thread.mentor;
 return result;
end $f$;
create function public.eb_discuss(op text,payload jsonb default '{}'::jsonb)
 returns jsonb language sql security invoker set search_path='' as $$select eb_private.discuss(op,payload)$$;
revoke all on function public.eb_discuss(text,jsonb),eb_private.discuss(text,jsonb) from public,anon,authenticated;
grant execute on function public.eb_discuss(text,jsonb),eb_private.discuss(text,jsonb) to authenticated;
notify pgrst,'reload schema';
