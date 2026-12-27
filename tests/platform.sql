-- Safe against an existing deployment: all fixture writes are rolled back.
begin;
do $check$
declare own uuid; os uuid:=gen_random_uuid(); mem uuid:=gen_random_uuid(); ms uuid:=gen_random_uuid();
 rev uuid:=gen_random_uuid(); rs uuid:=gen_random_uuid(); a jsonb; row_id uuid; result jsonb;
begin
 select user_id into own from eb_private.operators where access_level='owner';
 if own is null then raise exception 'existing owner required';end if;
 insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 (mem,mem::text||'@example.invalid',now(),'{"full_name":"QA member"}'),
 (rev,rev::text||'@example.invalid',now(),'{"full_name":"QA reviewer"}');
 insert into auth.sessions(id,user_id,created_at,updated_at) values(os,own,now(),now()),(ms,mem,now(),now()),(rs,rev,now(),now());
 insert into eb_private.operators(user_id,access_level) values(rev,'reviewer');
 perform set_config('request.jwt.claim.sub',own::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',own,'session_id',os)::text,true);
 a:=jsonb_build_object('viewer',own);
 if public.eb_action('dashboard')->>'staff' is distinct from 'owner' then raise exception 'owner lost';end if;
 perform public.eb_console('content',a);
 perform public.eb_console('ai',a);
 perform public.eb_console('subscriptions',a);
 perform public.eb_console('analytics',a);
 perform public.eb_console('settings',a);
 perform public.eb_console('save_content',a||'{"kind":"guide","category":"operation","title_ar":"اختبار QA","title_en":"QA draft","body_ar":"محتوى تجريبي","body_en":"Synthetic content","published":false}');
 select id into row_id from eb_private.platform_content where title_en='QA draft' order by updated_at desc limit 1;
 if row_id is null or public.eb_resources()::text like '%QA draft%' then raise exception 'draft exposure';end if;
 perform public.eb_console('save_content',a||jsonb_build_object('id',row_id)||'{"kind":"quiz","category":"operation","title_ar":"اختبار QA","title_en":"QA published","body_ar":"محتوى تجريبي","body_en":"Synthetic content","published":true}');
 if public.eb_resources()::text not like '%QA published%' then raise exception 'publish failed';end if;
 perform public.eb_console('save_settings',a||'{"announcement_ar":"اختبار","announcement_en":"QA announcement"}');
 if public.eb_resources()->'announcement'->>'en' is distinct from 'QA announcement' then raise exception 'settings';end if;
 perform public.eb_console('save_plan',a||'{"code":"pro","price_iqd":1000,"available":true}');
 perform public.eb_console('assign_plan',a||jsonb_build_object('id',mem,'code','pro'));
 if not exists(select 1 from eb_private.platform_subscriptions where user_id=mem and plan='pro') then raise exception 'assign';end if;
 perform public.eb_console('save_ai',a||'{"cloud_ai":true,"personal_ai":false,"daily_limit":1}');
 perform set_config('request.jwt.claim.sub',mem::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',mem,'session_id',ms)::text,true);
 begin
 perform public.eb_console('content',jsonb_build_object('viewer',mem));raise exception 'member allowed';
 exception when raise_exception then if sqlerrm<>'staff_only' then raise;end if;end;
 begin
 perform public.eb_console('save_settings',jsonb_build_object('viewer',own));raise exception 'forged owner allowed';
 exception when raise_exception then if sqlerrm<>'staff_only' then raise;end if;end;
 begin
 perform public.eb_ai_reserve('router');raise exception 'disabled engine allowed';
 exception when raise_exception then if sqlerrm<>'coach_off' then raise;end if;end;
 if not public.eb_ai_reserve('openai') then raise exception 'reserve';end if;
 begin
 perform public.eb_ai_reserve('openai');raise exception 'quota bypass';
 exception when raise_exception then if sqlerrm<>'limit' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',rev::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',rev,'session_id',rs)::text,true);
 begin
 perform public.eb_console('analytics',jsonb_build_object('viewer',rev));raise exception 'reviewer allowed';
 exception when raise_exception then if sqlerrm<>'staff_only' then raise;end if;end;
 perform public.eb_console('applications',jsonb_build_object('viewer',rev));
 if has_function_privilege('anon','public.eb_console(text,jsonb)','EXECUTE') or has_table_privilege('authenticated','eb_private.platform_content','SELECT') then raise exception 'grants';end if;
 if not exists(select 1 from eb_private.operators where user_id=own and access_level='owner') then raise exception 'owner changed';end if;
end $check$;
rollback;
select 'platform SQL checks passed; fixtures rolled back' as result,
 (select count(*) from eb_private.operators where access_level='owner') as owners,
 (select count(*) from auth.users) as accounts;
