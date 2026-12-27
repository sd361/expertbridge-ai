begin;
do $check$
declare own uuid; os uuid:=gen_random_uuid(); mem uuid:=gen_random_uuid(); ms uuid:=gen_random_uuid(); a jsonb;
begin
 select user_id into own from eb_private.operators where access_level='owner';
 insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values(mem,mem::text||'@example.invalid',now(),'{"full_name":"QA release reviewer"}');
 insert into auth.sessions(id,user_id,created_at,updated_at) values(os,own,now(),now()),(ms,mem,now(),now());
 insert into eb_private.operators(user_id,access_level) values(mem,'reviewer');
 perform set_config('request.jwt.claim.sub',own::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',own,'session_id',os)::text,true);
 a:=jsonb_build_object('viewer',own);
 if jsonb_array_length(public.eb_console('releases',a)->'rows')<>6 then raise exception 'missing platforms';end if;
 perform public.eb_console('save_release',a||'{"platform":"android","version":"0.9.2","stage":"draft","download_url":"","notes_ar":"اختبار","notes_en":"QA release"}');
 if public.eb_app_releases()::text like '%QA release%' then raise exception 'draft exposed';end if;
 perform public.eb_console('save_release',a||'{"platform":"android","version":"0.9.2","stage":"preview","download_url":"https://github.com/sd361/expertbridge-ai/actions/runs/123","notes_ar":"اختبار","notes_en":"QA release"}');
 if public.eb_app_releases()::text not like '%QA release%' then raise exception 'publish failed';end if;
 perform set_config('request.jwt.claim.sub',mem::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',mem,'session_id',ms)::text,true);
 begin perform public.eb_console('releases',jsonb_build_object('viewer',mem));raise exception 'reviewer allowed';
 exception when raise_exception then if sqlerrm<>'staff_only' then raise;end if;end;
end $check$;
rollback;
select (select count(*) from auth.users) accounts,(select count(*) from eb_private.operators where access_level='owner') owners,(select count(*) from eb_private.app_releases where stage='draft') drafts,(select count(*) from public.courses) courses;
