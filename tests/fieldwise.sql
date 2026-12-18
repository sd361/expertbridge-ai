-- Transactional fixtures only. Requires db/006_fieldwise.sql.
begin;
select set_config('fw.case_a',gen_random_uuid()::text,true),set_config('fw.case_b',gen_random_uuid()::text,true);
insert into auth.users(id,raw_user_meta_data) select current_setting('fw.case_'||x)::uuid,'{}'::jsonb from unnest(array['a','b']) x;
set local role authenticated;
do $test$
declare d jsonb:=jsonb_build_object('id',gen_random_uuid(),'revision',0,'body','{"track":"logic","tag":"DEMO","date":"2026-01-01","status":"Draft"}'::jsonb);
begin
 if has_table_privilege('authenticated','eb_private.fieldwise_reports','SELECT')
 or has_function_privilege('anon','public.eb_fieldwise(text,jsonb)','EXECUTE')
 or has_function_privilege('anon','eb_private.fw_records(text,jsonb)','EXECUTE') then raise exception 'privilege'; end if;
 perform set_config('request.jwt.claim.sub',current_setting('fw.case_a'),true);
 if public.eb_fieldwise('save',d)->>'revision' is distinct from '1' then raise exception 'insert'; end if;
 d:=d||'{"revision":1}';
 if jsonb_array_length(public.eb_fieldwise('list'))<>1 or public.eb_fieldwise('get',d)->'body' is distinct from d->'body' then raise exception 'read'; end if;
 perform set_config('request.jwt.claim.sub',current_setting('fw.case_b'),true);
 if public.eb_fieldwise('list')<>'[]'::jsonb then raise exception 'isolation'; end if;
 begin perform public.eb_fieldwise('get',d);raise exception 'cross read'; exception when raise_exception then if sqlerrm<>'unavailable' then raise; end if;end;
 begin perform public.eb_fieldwise('delete',d);raise exception 'cross delete'; exception when raise_exception then if sqlerrm<>'stale_report' then raise; end if;end;
 begin perform public.eb_fieldwise('save',d||jsonb_build_object('owner_id',current_setting('fw.case_a')));raise exception 'cross update'; exception when raise_exception then if sqlerrm<>'stale_report' then raise; end if;end;
 perform set_config('request.jwt.claim.sub',current_setting('fw.case_a'),true);
 if public.eb_fieldwise('save',d)->>'revision' is distinct from '2' then raise exception 'update'; end if;
 begin perform public.eb_fieldwise('save',d);raise exception 'stale accepted'; exception when raise_exception then if sqlerrm<>'stale_report' then raise; end if;end;
 perform public.eb_fieldwise('delete',d||'{"revision":2}');
 if public.eb_fieldwise('list')<>'[]'::jsonb then raise exception 'delete'; end if;
end $test$;
select 'ownership, CRUD, conflicts passed' as result;
rollback;
