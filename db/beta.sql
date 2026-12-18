-- Upgrade the v0.4 schema once. No account/booking rows are removed.
create schema if not exists eb_private;
revoke all on schema eb_private from public, anon, authenticated;
grant usage on schema eb_private to authenticated;
do $$
begin
 if exists(select 1 from pg_extension where extname='btree_gist' and extnamespace='public'::regnamespace)
 then alter extension btree_gist set schema extensions; end if;
end $$;

-- Preserve the signup trigger, retire the previous remote procedures. Otherwise an
-- older client could circumvent the new state or availability checks.
revoke execute on function public.create_profile_after_signup(), public.book_expert_slot(uuid,text),
 public.cancel_my_booking(uuid), public.list_available_expert_slots(uuid) from public,anon,authenticated;
alter function public.create_profile_after_signup() set schema eb_private;
alter function public.book_expert_slot(uuid,text) set schema eb_private;
alter function public.cancel_my_booking(uuid) set schema eb_private;
alter function public.list_available_expert_slots(uuid) set schema eb_private;

alter table public.experts add column display_name text not null default '';
alter table public.expert_slots add column private_slot boolean not null default false,
 add column withdrawn boolean not null default false;
alter table public.courses alter column expert_id drop not null, add column code text unique;
alter table public.lessons add column code text unique;
alter table public.profiles add column study_goal text not null default '' check(length(study_goal)<=160);
alter table public.lesson_progress add column passed boolean not null default true;
create index courses_by_expert on public.courses(expert_id);
create index enrollments_by_course on public.enrollments(course_id);
create index progress_by_lesson on public.lesson_progress(lesson_id);
create index goals_by_learner on public.learning_goals(learner_id);
create index bookings_by_slot on public.bookings(slot_id);
create index bookings_active_learner on public.bookings(learner_id,slot_id) where status in ('requested','confirmed');
revoke all on public.profiles, public.experts, public.expert_applications, public.expert_slots,
 public.bookings, public.courses, public.lessons, public.enrollments, public.lesson_progress,
 public.learning_goals, public.tech_updates, public.payments from public, anon, authenticated;
grant select(user_id,display_name,headline_ar,headline_en,bio_ar,bio_en,category,experience_years,
 rate_iqd,is_approved,accepting_bookings) on public.experts to anon,authenticated;
grant select(id,code,title_ar,title_en,description_ar,description_en,published) on public.courses to anon,authenticated;
grant select(id,code,course_id,title_ar,title_en,order_index,duration_seconds) on public.lessons to anon,authenticated;
grant select on public.bookings,public.enrollments,public.lesson_progress,public.expert_applications,
 public.profiles,public.expert_slots to authenticated;
-- Anonymous visitors see only approved public bios. Slot links, participant details
-- and course progress stay private. Only RPCs below may write application state.
drop policy "profiles_read_public_experts" on public.profiles;
drop policy "slots_read_approved" on public.expert_slots;
drop policy "slots_delete_own_unbooked" on public.expert_slots;
drop policy "slots_create_own" on public.expert_slots;
drop policy "applications_submit" on public.expert_applications;
drop policy "enrollments_own_insert" on public.enrollments;
drop policy "progress_own_insert" on public.lesson_progress;
drop policy "progress_own_delete" on public.lesson_progress;
drop policy "goals_own_insert" on public.learning_goals;

-- Only the caller's calendar and progress. Bookings are never discoverable from a link alone.
create function eb_private.dashboard() returns jsonb language plpgsql stable
 security definer set search_path='' as $fn$
declare uid uuid:=auth.uid();
begin
 if uid is null then raise exception 'sign_in'; end if;
 return jsonb_build_object(
  'uid',uid,
  'name',(select full_name from public.profiles where id=uid),
  'goal',(select study_goal from public.profiles where id=uid),
  'approved',exists(select 1 from public.experts where user_id=uid and is_approved and accepting_bookings and rate_iqd=0),
  'application',(select status from public.expert_applications where applicant_id=uid),
  'enrolled',coalesce((select jsonb_agg(c.code) from public.enrollments en join public.courses c on c.id=en.course_id
     where en.learner_id=uid and c.published and c.code is not null),'[]'),
  'progress',coalesce((select jsonb_object_agg(l.code,lp.passed) from public.lesson_progress lp
     join public.lessons l on l.id=lp.lesson_id where lp.learner_id=uid and l.code is not null),'{}'),
  'slots',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'start',s.starts_at,'end',s.ends_at,
      'private',s.private_slot) order by s.starts_at) from public.expert_slots s where s.expert_id=uid
      and s.starts_at>now() and not s.withdrawn and not exists(select 1 from public.bookings b
       where b.slot_id=s.id and b.status<>'cancelled')),'[]'),
  'bookings',coalesce((select jsonb_agg(jsonb_build_object('id',b.id,'slot',s.id,'start',s.starts_at,
      'end',s.ends_at,'topic',b.topic,'status',b.status,'host',b.expert_id=uid,
      'other',coalesce(nullif(p.full_name,''),'—'),'private',s.private_slot)
       order by s.starts_at) from public.bookings b join public.expert_slots s on s.id=b.slot_id
       join public.profiles p on p.id=case when b.expert_id=uid then b.learner_id else b.expert_id end
       where uid in (b.learner_id,b.expert_id)),'[]'));
end; $fn$;

-- The UUID in a private link is a random capability for a single slot. It exposes
-- only the host's chosen display name and time. The host must confirm every request.
create function eb_private.action(op text, args jsonb) returns jsonb language plpgsql
 security definer set search_path='' as $fn$
declare uid uuid:=auth.uid(); t text; cid uuid; lid uuid;
 s public.expert_slots%rowtype; b public.bookings%rowtype;
 ts timestamptz; te timestamptz; priv boolean;
begin
 if uid is null or args is null or jsonb_typeof(args)<>'object' then raise exception 'sign_in'; end if;
 if length(args::text)>5000 then raise exception 'invalid'; end if;
 if op='dashboard' then return eb_private.dashboard(); end if;
 if op='availability' then
   return coalesce((select jsonb_agg(row_to_json(a)) from (
    select x.id,x.starts_at as start,x.ends_at as "end",x.private_slot as private,
      case when x.private_slot then p.full_name else e.display_name end as name
    from public.expert_slots x join public.experts e on e.user_id=x.expert_id
    join public.profiles p on p.id=e.user_id
    where x.starts_at>now() and not x.withdrawn and x.expert_id<>uid and
    ((x.private_slot and x.id=(args->>'invite')::uuid) or
     (not x.private_slot and e.user_id=(args->>'expert')::uuid and e.is_approved and e.accepting_bookings and e.rate_iqd=0))
    and not exists(select 1 from public.bookings bk where bk.slot_id=x.id and bk.status<>'cancelled')
    order by x.starts_at limit 60) a),'[]'::jsonb);
 end if;
 if op='room' then
  select * into b from public.bookings where id=(args->>'id')::uuid and uid in (learner_id,expert_id) and status='confirmed';
  if not found then raise exception 'forbidden'; end if;
  select * into s from public.expert_slots where id=b.slot_id;
  if now()<s.starts_at-interval '10 minutes' or now()>=s.ends_at then raise exception 'outside_window'; end if;
  return jsonb_build_object('uid',uid,'host',uid=b.expert_id,'expires',s.ends_at);
 end if;
 if op='goal' then
   t:=trim(coalesce(args->>'goal',''));
   if length(t)>160 then raise exception 'invalid'; end if;
   update public.profiles set study_goal=t where id=uid;
 elsif op='apply' then
   t:=trim(args->>'text');
   if length(coalesce(t,'')) not between 20 and 1200 or coalesce(args->>'category','') not in ('electrical','software','english','contracts')
      or exists(select 1 from public.experts where user_id=uid and is_approved)
     then raise exception 'invalid'; end if;
   insert into public.expert_applications(applicant_id,category,qualifications)
      values (uid,args->>'category',t) on conflict (applicant_id) do nothing;
   if not found then raise exception 'pending'; end if;
 elsif op in ('enroll','answer') then
   select id into cid from public.courses where code=args->>'course' and published;
   if not found then raise exception 'invalid'; end if;
   if op='enroll' then
     insert into public.enrollments(learner_id,course_id) values(uid,cid) on conflict do nothing;
   else
     select l.id into lid from public.lessons l join public.enrollments en on en.course_id=l.course_id
       where en.learner_id=uid and l.course_id=cid and l.code=args->>'lesson';
     if not found or jsonb_typeof(args->'passed') is distinct from 'boolean' then raise exception 'enroll_first'; end if;
     insert into public.lesson_progress(learner_id,lesson_id,passed) values(uid,lid,(args->>'passed')::boolean)
       on conflict (learner_id,lesson_id) do update set passed=excluded.passed,completed_at=now();
   end if;
 elsif op='slot' then
   ts:=(args->>'start')::timestamptz; te:=(args->>'end')::timestamptz; priv:=coalesce((args->>'private')::boolean,true);
   if ts is null or te is null or ts<=now() or ts>now()+interval '180 days'
    or te-ts not in (interval '30 minutes',interval '45 minutes',interval '60 minutes') then raise exception 'invalid_time'; end if;
   perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
   if (select count(*) from public.expert_slots where expert_id=uid and starts_at>now() and not withdrawn)>=30
      or (select count(*) from public.expert_slots where expert_id=uid and created_at>now()-interval '24 hours')>=60 then raise exception 'limit'; end if;
   if exists(select 1 from public.bookings bk join public.expert_slots x on x.id=bk.slot_id where bk.learner_id=uid
       and bk.status in ('requested','confirmed') and x.starts_at<te and x.ends_at>ts) then raise exception 'overlap'; end if;
   if priv then
    insert into public.experts(user_id,headline_ar,headline_en,category,rate_iqd)
     values(uid,'جلسة خاصة','Private session','peer',0) on conflict do nothing;
   elsif not exists(select 1 from public.experts where user_id=uid and is_approved and accepting_bookings and rate_iqd=0)
     then raise exception 'approval_required'; end if;
   insert into public.expert_slots(expert_id,starts_at,ends_at,private_slot) values(uid,ts,te,priv);
 elsif op='withdraw' then
   select * into s from public.expert_slots where id=(args->>'id')::uuid and expert_id=uid and starts_at>now() for update;
   if not found or exists(select 1 from public.bookings where slot_id=s.id and status<>'cancelled') then raise exception 'unavailable'; end if;
   if exists(select 1 from public.bookings where slot_id=s.id) then
     update public.expert_slots set withdrawn=true where id=s.id;
   else delete from public.expert_slots where id=s.id; end if;
 elsif op='book' then
   t:=trim(args->>'topic');
   if length(coalesce(t,'')) not between 3 and 500 then raise exception 'invalid'; end if;
   perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
   select * into s from public.expert_slots where id=(args->>'id')::uuid and not withdrawn for update;
   if not found or s.starts_at<=now() or s.expert_id=uid then raise exception 'unavailable'; end if;
   if not s.private_slot and not exists(select 1 from public.experts where user_id=s.expert_id and is_approved and accepting_bookings and rate_iqd=0)
     then raise exception 'unavailable'; end if;
   if exists(select 1 from public.bookings where slot_id=s.id and status<>'cancelled') then raise exception 'unavailable'; end if;
   if exists(select 1 from public.expert_slots x where not x.withdrawn and x.starts_at<s.ends_at and x.ends_at>s.starts_at and
    (x.expert_id=uid or exists(select 1 from public.bookings k where k.learner_id=uid and k.slot_id=x.id and k.status in ('requested','confirmed'))))
     then raise exception 'overlap'; end if;
   if (select count(*) from public.bookings where learner_id=uid and created_at>now()-interval '24 hours')>=20 then raise exception 'limit'; end if;
   insert into public.bookings(slot_id,learner_id,expert_id,topic,price_iqd) values(s.id,uid,s.expert_id,t,0);
 elsif op in ('confirm','cancel','complete') then
   select * into b from public.bookings where id=(args->>'id')::uuid and uid in (expert_id,learner_id) for update;
   if not found then raise exception 'forbidden'; end if;
   select * into s from public.expert_slots where id=b.slot_id for update;
   if op='confirm' and b.expert_id=uid and b.status='requested' and s.ends_at>now() then
     update public.bookings set status='confirmed' where id=b.id;
   elsif op='complete' and b.expert_id=uid and b.status='confirmed' and s.ends_at<=now() then
     update public.bookings set status='completed' where id=b.id;
   elsif op='cancel' and b.status in ('requested','confirmed') and s.starts_at>now()
     and (uid=b.expert_id or s.starts_at>now()+interval '24 hours') then
     update public.bookings set status='cancelled' where id=b.id;
   else raise exception 'state'; end if;
 else raise exception 'invalid'; end if;
 return eb_private.dashboard();
end; $fn$;

create function public.eb_action(op text,args jsonb default '{}') returns jsonb
 language sql security invoker set search_path='' as $$select eb_private.action(op,args)$$;
revoke all on function public.eb_action(text,jsonb),eb_private.action(text,jsonb),eb_private.dashboard() from public,anon,authenticated;
grant execute on function public.eb_action(text,jsonb),eb_private.action(text,jsonb) to authenticated;

-- Withdrawn slots keep the times of cancelled bookings without blocking future scheduling.
do $$
declare k text;
begin
 select conname into strict k from pg_constraint where conrelid='public.expert_slots'::regclass and contype='x';
 execute format('alter table public.expert_slots drop constraint %I',k);
end $$;
alter table public.expert_slots add constraint expert_time_window
 exclude using gist(expert_id with =, tstzrange(starts_at,ends_at,'[)') with &&) where (not withdrawn);
notify pgrst,'reload schema';

-- The four editorial courses belong to the platform, never to a fictional person.
insert into public.courses(code,title_ar,title_en,description_ar,description_en,published) values ('loop','قراءة إشارات القياس','Reading instrument signals','حوّل التيار إلى قيمة هندسية وتحقق من النتيجة.','Convert a current into an engineering value and check it.',true);
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'loop-0','من التيار إلى النسبة','From current to percentage',0 from public.courses where code='loop';
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'loop-1','تحديد ضغط الخط','Calculating line pressure',1 from public.courses where code='loop';
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'loop-2','عندما يبدأ المدى فوق الصفر','A non-zero lower limit',2 from public.courses where code='loop';
insert into public.courses(code,title_ar,title_en,description_ar,description_en,published) values ('english','الإنجليزية لتسليم الوردية','English for shift handover','صِف ملاحظة، حدّد وقتها، واتفق على المتابعة.','Report an observation, establish the time and agree on follow-up.',true);
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'english-0','وصف الملاحظة','Report an observation',0 from public.courses where code='english';
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'english-1','التعبير عن حالة مستمرة','Describe an ongoing state',1 from public.courses where code='english';
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'english-2','تحديد المسؤول والموعد','Assign follow-up',2 from public.courses where code='english';
insert into public.courses(code,title_ar,title_en,description_ar,description_en,published) values ('bids','مقارنة عروض المورّدين','Comparing supplier bids','وحّد نطاق العرض واحسب الكلفة الكلية للمقارنة.','Align the scope and compare delivered costs.',true);
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'bids-0','حدود العرض','Scope of supply',0 from public.courses where code='bids';
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'bids-1','تكلفة التسليم','Delivered cost',1 from public.courses where code='bids';
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'bids-2','توثيق القرار','Record a recommendation',2 from public.courses where code='bids';
insert into public.courses(code,title_ar,title_en,description_ar,description_en,published) values ('sql','أساسيات SQL للأعطال','SQL for fault logs','استخرج الأعطال المفتوحة ورتّبها حسب الأولوية.','Filter open records and sort by priority.',true);
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'sql-0','اختيار الأعمدة','Selecting columns',0 from public.courses where code='sql';
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'sql-1','تصفية الأعطال','Filtering rows',1 from public.courses where code='sql';
insert into public.lessons(course_id,code,title_ar,title_en,order_index) select id,'sql-2','ترتيب الأولوية','Sorting by priority',2 from public.courses where code='sql';
