-- Run in one transaction on a test database after 004_practice.sql.
begin;
select set_config('lab.fixture_a',gen_random_uuid()::text,true),set_config('lab.fixture_b',gen_random_uuid()::text,true);
insert into auth.users(id,raw_user_meta_data) select current_setting('lab.fixture_'||x)::uuid, '{}'::jsonb from unnest(array['a','b']) x;
set local role authenticated;
do $test$
declare r jsonb; v jsonb:=jsonb_build_object('track','bids','variant',0,'marks',5,'run',gen_random_uuid());
begin
 if has_table_privilege('authenticated','eb_private.practice_results','SELECT')
    or has_function_privilege('anon','public.eb_practice(jsonb)','EXECUTE')
    or has_function_privilege('anon','eb_private.practice_result(jsonb)','EXECUTE') then raise exception 'grants'; end if;
 perform set_config('request.jwt.claim.sub',current_setting('lab.fixture_a'),true);
 r:=public.eb_action('apply',jsonb_build_object('category','protection','text','Teaching current transformer ratio in test examples'));
 if r->>'application' is distinct from 'submitted' or (r->>'approved')::boolean then raise exception 'application'; end if;
 r:=public.eb_practice(v);
 if (r#>>'{bids,first}') is distinct from '2' then raise exception 'score'; end if;
 if public.eb_practice(v) is distinct from r then raise exception 'duplicate'; end if;
 r:=public.eb_practice(v||jsonb_build_object('marks',7,'run',gen_random_uuid()));
 if r->'bids' is distinct from '{"attempts":2,"first":2,"best":3,"marks":7,"variant":0}'::jsonb then raise exception 'retest'; end if;
 perform set_config('request.jwt.claim.sub',current_setting('lab.fixture_b'),true);
 if public.eb_practice() is distinct from '{}'::jsonb then raise exception 'isolation'; end if;
 perform public.eb_practice(v||jsonb_build_object('learner',current_setting('lab.fixture_a')));
 perform set_config('request.jwt.claim.sub',current_setting('lab.fixture_a'),true);
 if public.eb_practice() is distinct from r then raise exception 'tampering'; end if;
 begin
  perform public.eb_practice(v||'{"marks":8}');
  raise exception 'invalid mask accepted';
 exception when raise_exception then if sqlerrm<>'invalid' then raise; end if; end;
end $test$;
select 'practice checks passed' as result;
rollback;
