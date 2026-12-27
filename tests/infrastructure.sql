begin;
do $check$
declare own uuid; sess uuid:=gen_random_uuid(); mem uuid:=gen_random_uuid(); ms uuid:=gen_random_uuid();
 a jsonb; backup_id uuid; draft_id uuid; prior int; res jsonb;
begin
 select user_id into own from eb_private.operators where access_level='owner';
 if own is null then raise exception 'owner required';end if;
 insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values(mem,mem::text||'@example.invalid',now(),'{"full_name":"QA infra reviewer"}');
 insert into auth.sessions(id,user_id,created_at,updated_at) values(sess,own,now(),now()),(ms,mem,now(),now());
 insert into eb_private.operators(user_id,access_level) values(mem,'reviewer');
 perform set_config('request.jwt.claim.sub',own::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',own,'session_id',sess)::text,true);
 a:=jsonb_build_object('viewer',own);
 res:=public.eb_console('infrastructure',a);
 if (res->'inventory'->>'owners')::int<>1 then raise exception 'owner inventory';end if;
 draft_id:=(public.eb_console('save_infra',a||'{"db_ref":"abcdefghijklmnopqrst","hosting":"railway","host":"staging.example.invalid"}')->>'id')::uuid;
 perform public.eb_console('rollback_infra',a||jsonb_build_object('id',draft_id));
 if (select count(*) from eb_private.infra_drafts where db_ref='abcdefghijklmnopqrst')<>2 then raise exception 'draft rollback';end if;
 select daily_limit into prior from eb_private.platform_config;
 backup_id:=(public.eb_console('backup_infra',a)->>'id')::uuid;
 perform public.eb_console('save_ai',a||jsonb_build_object('cloud_ai',true,'personal_ai',true,'daily_limit',case when prior=1000 then 999 else prior+1 end));
 begin
 perform public.eb_console('restore_infra',a||jsonb_build_object('id',backup_id,'confirm','bad'));raise exception 'confirmation bypass';
 exception when raise_exception then if sqlerrm<>'invalid' then raise;end if;end;
 perform public.eb_console('restore_infra',a||jsonb_build_object('id',backup_id,'confirm','RESTORE'));
 if (select daily_limit from eb_private.platform_config) is distinct from prior then raise exception 'restore failed';end if;
 perform set_config('request.jwt.claim.sub',mem::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',mem,'session_id',ms)::text,true);
 begin
 perform public.eb_console('infrastructure',jsonb_build_object('viewer',mem));raise exception 'reviewer allowed';
 exception when raise_exception then if sqlerrm<>'staff_only' then raise;end if;end;
 if has_table_privilege('authenticated','eb_private.infra_snapshots','SELECT') or has_function_privilege('anon','eb_private.infra_console(text,jsonb)','EXECUTE') then raise exception 'grants';end if;
end $check$;
rollback;
select 'infrastructure SQL checks passed; fixtures rolled back' as result,
 (select count(*) from auth.users) accounts,(select count(*) from eb_private.operators where access_level='owner') owners,
 (select count(*) from public.courses) courses,(select count(*) from eb_private.infra_drafts) drafts,(select count(*) from eb_private.infra_snapshots) snapshots;
