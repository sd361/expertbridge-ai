begin;
select set_config('fw.learner',gen_random_uuid()::text,true),
 set_config('fw.mentor',gen_random_uuid()::text,true),set_config('fw.other',gen_random_uuid()::text,true);
insert into auth.users(id,raw_user_meta_data) select current_setting('fw.'||x)::uuid,'{}'::jsonb from unnest(array['learner','mentor','other']) x;
insert into public.experts(user_id,headline_ar,headline_en,category,rate_iqd,display_name,is_approved,accepting_bookings)
 values(current_setting('fw.mentor')::uuid,'مدرّب','Test mentor','logic',0,'TEST',true,true),
 (current_setting('fw.other')::uuid,'مدرّب','Test mentor','logic',0,'UNAPPROVED',false,true);
set local role authenticated;
do $test$
declare a jsonb:=jsonb_build_object('mentor',current_setting('fw.mentor'),'nonce',gen_random_uuid(),'area','logic','kind','field','variant',1,'text','Example question');
 thread jsonb;answer jsonb;r jsonb;
begin
 if has_function_privilege('anon','public.eb_discuss(text,jsonb)','EXECUTE') or has_table_privilege('authenticated','eb_private.discussions','SELECT') then raise exception 'grants'; end if;
 perform set_config('request.jwt.claim.sub',current_setting('fw.learner'),true);
 begin perform public.eb_discuss('start',a||'{"area":"loop"}');raise exception 'incorrect specialty'; exception when raise_exception then if sqlerrm<>'mentor_unavailable' then raise;end if;end;
 begin perform public.eb_discuss('start',a||jsonb_build_object('mentor',current_setting('fw.other')));raise exception 'unapproved'; exception when raise_exception then if sqlerrm<>'mentor_unavailable' then raise;end if;end;
 thread:=public.eb_discuss('start',a);
 if public.eb_discuss('start',a) is distinct from thread then raise exception 'duplicate';end if;
 if jsonb_array_length(public.eb_discuss('list'))<>1 then raise exception 'list';end if;
 perform set_config('request.jwt.claim.sub',current_setting('fw.other'),true);
 if public.eb_discuss('list')<>'[]'::jsonb then raise exception 'access';end if;
 begin perform public.eb_discuss('read',thread);raise exception 'outsider read'; exception when raise_exception then if sqlerrm<>'forbidden' then raise;end if;end;
 begin perform public.eb_discuss('reply',thread||a);raise exception 'outsider reply'; exception when raise_exception then if sqlerrm<>'forbidden' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',current_setting('fw.mentor'),true);
 answer:=thread||jsonb_build_object('nonce',gen_random_uuid(),'text','Review the observation');
 r:=public.eb_discuss('reply',answer);
 if r#>>'{messages,1,mine}' is distinct from 'true' or r#>>'{messages,0,mine}' is distinct from 'false' then raise exception 'directions';end if;
 if public.eb_discuss('reply',answer) is distinct from r then raise exception 'duplicate reply';end if;
 perform set_config('request.jwt.claim.sub',current_setting('fw.learner'),true);
 if public.eb_discuss('read',thread)#>>'{messages,1,text}' is distinct from 'Review the observation' then raise exception 'learner view';end if;
 perform public.eb_discuss('close',thread);
 begin perform public.eb_discuss('reply',answer);raise exception 'closed reply'; exception when raise_exception then if sqlerrm<>'state' then raise;end if;end;
end $test$;
select 'verified topic, two-way replies, isolation, approval, retry, close' as result;
rollback;
