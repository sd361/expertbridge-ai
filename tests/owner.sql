-- Run on a disposable project after 009. Test data is entirely transactional.
begin;
do $fixtures$
declare k text; account uuid; sid uuid;
begin
 if exists(select from eb_private.operators where access_level='owner')
    or exists(select from eb_private.owner_invitation) then raise exception 'use an empty test instance'; end if;
 foreach k in array array['intended','other'] loop
  account:=gen_random_uuid();sid:=gen_random_uuid();
  perform set_config('check.'||k,account::text,true);
  perform set_config('check.'||k||'sid',sid::text,true);
  insert into auth.users(id,email,confirmation_sent_at,email_confirmed_at,raw_user_meta_data)
   values(account,account::text||'@example.invalid',now()-interval '1 day',
     case when k='other' then now() end,'{"staff":"owner"}');
  insert into auth.sessions(id,user_id,created_at,updated_at) values(sid,account,now(),now());
 end loop;
 insert into eb_private.owner_invitation(address_digest,ticket_digest,expires_at)
 values(sha256(convert_to(current_setting('check.intended')||'@example.invalid','UTF8')),
        sha256(convert_to(repeat('c',64),'UTF8')),now()+interval '1 hour');
end $fixtures$;
set local role authenticated;
do $guards$
declare k text;
begin
 if has_function_privilege('anon','public.eb_accept_owner(text)','execute')
 or has_table_privilege('authenticated','eb_private.owner_invitation','select')
 or has_table_privilege('authenticated','eb_private.owner_invitation','insert')
 then raise exception 'unexpected invitation access'; end if;
 foreach k in array array['other','intended'] loop
  perform set_config('request.jwt.claim.sub',current_setting('check.'||k),true);
  perform set_config('request.jwt.claims',jsonb_build_object('session_id',current_setting('check.'||k||'sid'),'amr','[{"method":"password"}]'::jsonb)::text,true);
  if public.eb_accept_owner(repeat('c',64)) then raise exception 'wrong address or unconfirmed'; end if;
 end loop;
end $guards$;
reset role;
update auth.users set email_confirmed_at=now() where id=current_setting('check.intended')::uuid;
update auth.sessions set created_at=now()-interval '1 hour' where id=current_setting('check.intendedsid')::uuid;
set local role authenticated;
do $$begin if public.eb_accept_owner(repeat('c',64)) then raise exception 'stale session'; end if;end$$;
reset role;
update auth.sessions set created_at=now() where id=current_setting('check.intendedsid')::uuid;
update eb_private.owner_invitation set issued_at=now()-interval '2 days',expires_at=now()-interval '1 day';
set local role authenticated;
do $$begin if public.eb_accept_owner(repeat('c',64)) then raise exception 'expired'; end if;end$$;
reset role;
update eb_private.owner_invitation set issued_at=now(),expires_at=now()+interval '1 hour';
set local role authenticated;
do $claim$
declare sid text:=current_setting('check.intendedsid');
begin
 perform set_config('request.jwt.claims',jsonb_build_object('session_id',sid)::text,true);
 if public.eb_accept_owner(repeat('c',64)) then raise exception 'no password'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('session_id',current_setting('check.othersid'),'amr','[{"method":"password"}]'::jsonb)::text,true);
 if public.eb_accept_owner(repeat('c',64)) then raise exception 'foreign session'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('session_id',sid,'amr','[{"method":"password"}]'::jsonb)::text,true);
 if public.eb_accept_owner(repeat('d',64)) or public.eb_accept_owner(null) then raise exception 'bad ticket'; end if;
 if public.eb_action('dashboard')->>'staff' is not null then raise exception 'implicit activation'; end if;
 if not public.eb_accept_owner(repeat('c',64)) then raise exception 'verified owner rejected'; end if;
 if public.eb_action('dashboard')->>'staff' is distinct from 'owner' then raise exception 'no role'; end if;
 if public.eb_accept_owner(repeat('c',64)) then raise exception 'double activation'; end if;
end $claim$;
reset role;
do $$begin
 if exists(select from eb_private.owner_invitation)
 or (select count(*) from eb_private.operator_events where operation='activate' and actor=current_setting('check.intended')::uuid)<>1
 then raise exception 'audit event or consumption';end if;
end$$;
rollback;
