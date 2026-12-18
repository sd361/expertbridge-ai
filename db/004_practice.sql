-- Additive upgrade, after beta.sql. One compact training record per person and topic.
-- Answers are not stored. These marks guide practice and do not certify a qualification.
create table eb_private.practice_results (
  learner uuid not null references public.profiles(id) on delete cascade,
  topic text not null check (topic in ('loop','protection','logic','pump','power','commission','english','bids','sql')),
  first_score smallint not null check (first_score between 0 and 3),
  best smallint not null check (best between 0 and 3),
  marks smallint not null check (marks between 0 and 7),
  variant smallint not null check (variant between 0 and 3),
  attempts int not null default 1 check (attempts > 0),
  last_run uuid not null,
  primary key(learner,topic)
);
alter table eb_private.practice_results enable row level security;
revoke all on eb_private.practice_results from public,anon,authenticated;

create function eb_private.practice_result(payload jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $body$
declare
  me uuid:=auth.uid();
  track text:=payload->>'track';
  mask int;
  v int;
  run_id uuid;
  score int;
begin
  if me is null then raise exception 'sign_in'; end if;
  if payload is null or jsonb_typeof(payload)<>'object' or length(payload::text)>240 then
    raise exception 'invalid';
  end if;
  if payload<>'{}'::jsonb then
    if coalesce(track,'') not in ('loop','protection','logic','pump','power','commission','english','bids','sql')
       or coalesce(payload->>'marks','') !~ '^[0-7]$'
       or coalesce(payload->>'variant','') !~ '^[0-3]$'
       or (payload->>'run') is null then raise exception 'invalid'; end if;
    mask:=(payload->>'marks')::int;
    v:=(payload->>'variant')::int;
    run_id:=(payload->>'run')::uuid;
    score:=(mask&1)+((mask>>1)&1)+((mask>>2)&1);
    insert into eb_private.practice_results as old (learner,topic,first_score,best,marks,variant,last_run)
      values(me,track,score,score,mask,v,run_id)
    on conflict(learner,topic) do update set
      marks=excluded.marks, variant=excluded.variant, best=greatest(old.best,excluded.best),
      attempts=old.attempts+1, last_run=excluded.last_run
      where old.last_run<>excluded.last_run;
  end if;
  return (select coalesce(jsonb_object_agg(topic,jsonb_build_object(
    'first',first_score,'best',best,'marks',marks,'variant',variant,'attempts',attempts)), '{}'::jsonb)
    from eb_private.practice_results where learner=me);
end
$body$;
create function public.eb_practice(payload jsonb default '{}'::jsonb) returns jsonb
  language sql security invoker set search_path='' as $fun$
  select eb_private.practice_result(payload)
$fun$;
revoke all on function public.eb_practice(jsonb),eb_private.practice_result(jsonb) from public,anon,authenticated;
grant execute on function public.eb_practice(jsonb),eb_private.practice_result(jsonb) to authenticated;
notify pgrst,'reload schema';

-- Keep the existing application path. Only extend the exact specialty allow-list.
do $change$
declare
  before_def text:=pg_get_functiondef('eb_private.action(text,jsonb)'::regprocedure);
  after_def text;
begin
  after_def:=replace(before_def, $$not in ('electrical','software','english','contracts')$$,
    $$not in ('electrical','software','english','contracts','protection','logic','pump','power','commission')$$);
  if before_def=after_def then raise exception 'Unexpected application function. Review before upgrading.'; end if;
  execute after_def;
end $change$;
