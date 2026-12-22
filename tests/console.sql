-- Disposable fixtures for an isolated test project, entire transaction rolls back.
begin;
do $setup$
declare k text; id1 uuid; sid uuid;
begin
 foreach k in array array['owner','caller','candidate','helper','other'] loop
  id1:=gen_random_uuid();sid:=gen_random_uuid();
  perform set_config('check.'||k,id1::text,true);
  perform set_config('check.'||k||'sid',sid::text,true);
  insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
   values(id1,id1::text||'@example.invalid',case when k<>'other' then now() end,jsonb_build_object('full_name','QA '||k,'staff','owner'));
  insert into auth.sessions(id,user_id,created_at,updated_at) values(sid,id1,now(),now());
 end loop;
 begin
  perform eb_private.activate_first_owner(current_setting('check.other')::uuid);
  raise exception 'accepted unverified admin';
 exception when raise_exception then if sqlerrm<>'verified_account_required' then raise;end if;end;
 perform eb_private.activate_first_owner(current_setting('check.owner')::uuid);
 begin
  perform eb_private.activate_first_owner(current_setting('check.caller')::uuid);
  raise exception 'second owner';
 exception when raise_exception then if sqlerrm<>'already_configured' then raise;end if;end;
end $setup$;
set local role authenticated;
do $checks$
declare
 owner_id text:=current_setting('check.owner'); person text:=current_setting('check.caller');
 candidate text:=current_setting('check.candidate');helper text:=current_setting('check.helper');
 sid text:=current_setting('check.ownersid'); info jsonb; app text; slot text; book text;
 t timestamptz:=now()+interval '7 days'; step text; i int;
begin
 if has_function_privilege('authenticated','eb_private.activate_first_owner(uuid)','EXECUTE')
 or has_function_privilege('authenticated','eb_private.action(text,jsonb)','EXECUTE')
 or has_function_privilege('anon','public.eb_console(text,jsonb)','EXECUTE')
 or has_table_privilege('authenticated','eb_private.operators','select')
 or has_table_privilege('authenticated','eb_private.operator_events','insert')
 then raise exception 'unexpected privilege';end if;
 perform set_config('request.jwt.claim.sub',person,true);
 perform set_config('request.jwt.claims',jsonb_build_object('session_id',current_setting('check.callersid'))::text,true);
 if public.eb_action('dashboard')->>'staff' is not null then raise exception 'claimed role';end if;
 foreach step in array array['overview','members','applications','bookings','events','suspend','appoint','approve'] loop
  begin
   perform public.eb_console(step,jsonb_build_object('viewer',person,'id',person,'staff','owner'));
   raise exception 'non-staff call';
  exception when raise_exception then if sqlerrm<>'staff_only' then raise;end if;end;
 end loop;
 perform set_config('request.jwt.claim.sub',candidate,true);
 perform public.eb_action('apply','{"category":"protection","text":"Private QA text to verify confidentiality."}');
 perform set_config('request.jwt.claim.sub',owner_id,true);
 begin
  perform public.eb_console('members',jsonb_build_object('viewer',owner_id));
  raise exception 'stale session accepted';
 exception when raise_exception then if sqlerrm<>'staff_only' then raise;end if;end;
 perform set_config('request.jwt.claims',jsonb_build_object('session_id',sid)::text,true);
 if public.eb_action('dashboard')->>'staff' is distinct from 'owner' then raise exception 'missing role';end if;
 if (public.eb_console('overview',jsonb_build_object('viewer',owner_id))->>'members')::int<5 then raise exception 'overview';end if;
 info:=public.eb_console('members',jsonb_build_object('viewer',owner_id,'query','QA caller'));
 if jsonb_array_length(info->'rows')<>1 or not (info->'rows'->0?'email') then raise exception 'search'; end if;
 begin
  perform public.eb_console('suspend',jsonb_build_object('viewer',owner_id,'id',owner_id,'expected','owner'));
  raise exception 'self suspension';
 exception when raise_exception then if sqlerrm<>'staff_only' then raise;end if;end;
 perform public.eb_console('appoint',jsonb_build_object('viewer',owner_id,'id',helper,'expected','member'));
 perform set_config('request.jwt.claim.sub',helper,true);
 perform set_config('request.jwt.claims',jsonb_build_object('session_id',current_setting('check.helpersid'))::text,true);
 begin
  perform public.eb_console('members',jsonb_build_object('viewer',helper));raise exception 'reviewer access';
 exception when raise_exception then if sqlerrm<>'staff_only' then raise;end if;end;
 info:=public.eb_console('applications',jsonb_build_object('viewer',helper,'query','QA candidate','filter','pending'));
 app:=info->'rows'->0->>'id';
 if app is null or info->'rows'->0?'email' then raise exception 'application';end if;
 perform public.eb_console('review',jsonb_build_object('viewer',helper,'id',app,'expected','submitted'));
 begin
  perform public.eb_console('decline',jsonb_build_object('viewer',helper,'id',app,'expected','submitted'));raise exception 'lost update';
 exception when raise_exception then if sqlerrm<>'state' then raise;end if;end;
 perform public.eb_console('decline',jsonb_build_object('viewer',helper,'id',app,'expected','reviewing'));
 perform public.eb_console('reopen',jsonb_build_object('viewer',helper,'id',app,'expected','rejected'));
 perform public.eb_console('approve',jsonb_build_object('viewer',helper,'id',app,'expected','reviewing',
   'consent',true,'display','QA mentor','ar','تدريب تجريبي','en','Example mentor'));
 if not exists(select 1 from public.experts where user_id=candidate::uuid and display_name='QA mentor' and accepting_bookings
   and category='protection' and bio_ar is null and bio_en is null and rate_iqd=0) then raise exception 'bad listing';end if;
 perform set_config('request.jwt.claim.sub',candidate,true);
 info:=public.eb_action('slot',jsonb_build_object('start',t,'end',t+interval '30 minutes','private',false));
 slot:=info->'slots'->0->>'id';
 perform set_config('request.jwt.claim.sub',person,true);
 info:=public.eb_action('book',jsonb_build_object('id',slot,'topic','Confidential example'));
 book:=info->'bookings'->0->>'id';
 perform set_config('request.jwt.claim.sub',owner_id,true);
 perform set_config('request.jwt.claims',jsonb_build_object('session_id',sid)::text,true);
 info:=public.eb_console('bookings',jsonb_build_object('viewer',owner_id,'filter','upcoming'));
 if (info::text like '%Confidential example%') or book is null or info->'rows'->0->>'id' is distinct from book then raise exception 'privacy';end if;
 perform public.eb_console('cancel',jsonb_build_object('viewer',owner_id,'id',book,'expected','requested'));
 perform public.eb_console('remove',jsonb_build_object('viewer',owner_id,'id',helper,'expected','reviewer'));
 perform public.eb_console('suspend',jsonb_build_object('viewer',owner_id,'id',candidate,'expected','member'));
 perform set_config('request.jwt.claim.sub',candidate,true);
 if exists(select from public.profiles where id=candidate::uuid) then raise exception 'rls';end if;
 for i in 1..4 loop
  begin
   if i=1 then perform public.eb_action('dashboard');
   elsif i=2 then perform public.eb_fieldwise('list');
   elsif i=3 then perform public.eb_practice();
   else perform public.eb_discuss('list'); end if;
   raise exception 'suspension failure';
  exception when raise_exception then if sqlerrm<>'suspended' then raise;end if;end;
 end loop;
 perform set_config('request.jwt.claim.sub',owner_id,true);
 perform public.eb_console('resume',jsonb_build_object('viewer',owner_id,'id',candidate,'expected','suspended'));
 perform public.eb_console('list',jsonb_build_object('viewer',owner_id,'id',app,'expected','approved'));
 info:=public.eb_console('events',jsonb_build_object('viewer',owner_id));
 if jsonb_array_length(info->'rows')<11 or info::text like '%Private QA%' then raise exception 'audit';end if;
 perform set_config('request.jwt.claim.sub',candidate,true);
 if not (public.eb_action('dashboard')->>'approved')::boolean then raise exception 'restore failed';end if;
end $checks$;
reset role;
select 'passed' as staff_test;
rollback;
