-- Only in a test project. All fixture writes roll back. Run as a single script.
begin;
select set_config('eb.host',gen_random_uuid()::text,true),set_config('eb.a',gen_random_uuid()::text,true),
 set_config('eb.b',gen_random_uuid()::text,true),set_config('eb.outsider',gen_random_uuid()::text,true);
insert into auth.users(id,raw_user_meta_data)
 select current_setting('eb.'||x)::uuid,jsonb_build_object('full_name',x)
 from unnest(array['host','a','b','outsider']) x;
set local role authenticated;
do $test$
declare s jsonb; bid text; slot text; start_time timestamptz:=now()+interval '3 days'; blocked boolean;
begin
 perform set_config('request.jwt.claim.sub',current_setting('eb.host'),true);
 if has_table_privilege('authenticated','public.bookings','INSERT') or has_table_privilege('authenticated','public.experts','UPDATE')
 or has_function_privilege('anon','public.eb_action(text,jsonb)','EXECUTE') then raise exception 'grant failure'; end if;
 blocked:=false;
 begin
  perform public.eb_action('slot',jsonb_build_object('start',start_time,'end',start_time+interval '30 minutes','private',false));
 exception when raise_exception then if sqlerrm='approval_required' then blocked:=true; else raise; end if; end;
 if not blocked then raise exception 'self approval'; end if;
 s:=public.eb_action('slot',jsonb_build_object('start',start_time,'end',start_time+interval '30 minutes','private',true));
 slot:=s->'slots'->0->>'id';
 if slot is null then raise exception 'missing slot'; end if;
 blocked:=false;
 begin
  perform public.eb_action('slot',jsonb_build_object('start',start_time,'end',start_time+interval '45 minutes','private',true));
 exception when exclusion_violation then blocked:=true; end;
 if not blocked then raise exception 'overlap'; end if;
 perform set_config('request.jwt.claim.sub',current_setting('eb.a'),true);
 if jsonb_array_length(public.eb_action('availability',jsonb_build_object('invite',slot)))<>1 then raise exception 'no invite'; end if;
 s:=public.eb_action('book',jsonb_build_object('id',slot,'topic','Sample one'));
 bid:=s->'bookings'->0->>'id';
 perform public.eb_action('enroll','{"course":"loop"}');
 perform public.eb_action('enroll','{"course":"loop"}');
 s:=public.eb_action('answer','{"course":"loop","lesson":"loop-0","passed":true}');
 if s->'progress'->>'loop-0' is distinct from 'true' or jsonb_array_length(s->'enrolled')<>1 then raise exception 'progress'; end if;
 perform set_config('request.jwt.claim.sub',current_setting('eb.b'),true);
 if exists(select 1 from public.bookings where id=bid::uuid) or exists(select 1 from public.lesson_progress where learner_id=current_setting('eb.a')::uuid)
     or exists(select 1 from public.profiles where id=current_setting('eb.a')::uuid)
     or exists(select 1 from public.expert_slots where id=slot::uuid) then raise exception 'RLS failed'; end if;
 blocked:=false;
 begin perform public.eb_action('book',jsonb_build_object('id',slot,'topic','Second try'));
 exception when raise_exception then if sqlerrm='unavailable' then blocked:=true; else raise; end if; end;
 if not blocked then raise exception 'duplicate'; end if;
 perform set_config('request.jwt.claim.sub',current_setting('eb.a'),true);
 perform public.eb_action('cancel',jsonb_build_object('id',bid));
 perform set_config('request.jwt.claim.sub',current_setting('eb.b'),true);
 s:=public.eb_action('book',jsonb_build_object('id',slot,'topic','Rebooking'));
 bid:=s->'bookings'->0->>'id';
 perform set_config('request.jwt.claim.sub',current_setting('eb.host'),true);
 perform public.eb_action('confirm',jsonb_build_object('id',bid));
 if not exists(select 1 from public.bookings where id=bid::uuid and status='confirmed') then raise exception 'confirm failed'; end if;
 blocked:=false;
 begin perform public.eb_action('room',jsonb_build_object('id',bid));
 exception when raise_exception then if sqlerrm='outside_window' then blocked:=true; else raise; end if; end;
 if not blocked then raise exception 'early join'; end if;
 perform set_config('request.jwt.claim.sub',current_setting('eb.outsider'),true);
 blocked:=false;
 begin perform public.eb_action('room',jsonb_build_object('id',bid));
 exception when raise_exception then if sqlerrm='forbidden' then blocked:=true; else raise; end if; end;
 if not blocked then raise exception 'outsider'; end if;
end $test$;
select 'role, overlap, duplicate, cancellation, rebooking, confirmation, progress, access and time checks passed' as result;
rollback;
