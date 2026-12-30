-- Disposable test environment only. No emails are sent. Always rolls back.
begin;
do $qa$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); sa uuid:=gen_random_uuid(); sb uuid:=gen_random_uuid(); data jsonb; outp jsonb;
begin
 insert into auth.users(id,email,email_confirmed_at,is_anonymous) values(a,a::text||'@example.invalid',now(),false),(b,b::text||'@example.invalid',now(),false);
 insert into auth.sessions(id,user_id) values(sa,a),(sb,b);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'session_id',sa,'role','authenticated')::text,true);
 data:='{"rows":[{"topic":"mg-earned","rev":0,"steps":1,"studied":12,"pin":true,"note":"fictional example","edited":12}]}';
 outp:=public.eb_study('write',data);
 if outp#>>'{rows,0,rev}' is distinct from '1' then raise exception 'missing write';end if;
 begin perform public.eb_study('write',data); raise exception 'duplicate';exception when others then if sqlerrm<>'stale_report' then raise; end if;end;
 if public.eb_study('read')#>>'{rows,0,note}' is distinct from 'fictional example' then raise exception 'missing note';end if;
 perform public.eb_study('write',jsonb_set(data,'{rows,0,rev}','1'));
 if public.eb_study('read')#>>'{rows,0,rev}' is distinct from '2' then raise exception 'revision';end if;
 outp:=public.eb_study('join','{"pathway":"pms","contact":false,"score":4,"device":"desktop","experience":"complete","interest":"basic","feedback":"sample"}');
 if outp#>>'{entry,pathway}' is distinct from 'pms' then raise exception 'join';end if;
 begin perform public.eb_study('pilot-summary');raise exception 'unexpected owner';exception when others then if sqlerrm<>'staff_only' then raise;end if;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',b,'session_id',sb,'role','authenticated')::text,true);
 if public.eb_study('read')->'rows' <> '[]'::jsonb or public.eb_study('pilot')->>'entry' is not null then raise exception 'cross account records';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'session_id',sa,'role','authenticated')::text,true);
 if public.eb_study('leave')->>'entry' is not null then raise exception 'leave'; end if;
end $qa$;
select 'all ok' as results, has_function_privilege('anon','public.eb_study(text,jsonb)','execute') as anon_access,has_function_privilege('authenticated','public.eb_study(text,jsonb)','execute') as signed_in;
rollback;
