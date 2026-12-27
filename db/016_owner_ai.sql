create or replace function eb_private.platform_ai(engine_name text) returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'Asia/Baghdad')::date; cfg eb_private.platform_config%rowtype;
begin
 if engine_name='openai' and eb_private.console_access() is distinct from 'owner' then raise exception 'staff_only'; end if;
 if uid is null or not eb_private.can_use_app() or engine_name not in ('openai','router') then raise exception 'forbidden'; end if;
 if not exists(select 1 from auth.sessions s join auth.users u on u.id=s.user_id where s.user_id=uid and s.id=(auth.jwt()->>'session_id')::uuid and (s.not_after is null or s.not_after>now()) and u.email_confirmed_at is not null and u.deleted_at is null and not u.is_anonymous and (u.banned_until is null or u.banned_until<now())) then raise exception 'sign_in'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,881));
 select * into cfg from eb_private.platform_config;
 if (engine_name='router' and not cfg.personal_ai) or (engine_name='openai' and not cfg.cloud_ai) then raise exception 'coach_off';end if;
 if (select coalesce(sum(requests),0) from eb_private.platform_ai_usage where user_id=uid and day=d)>=cfg.daily_limit then raise exception 'limit';end if;
 insert into eb_private.platform_ai_usage values(uid,d,engine_name,1) on conflict(user_id,day,engine) do update set requests=eb_private.platform_ai_usage.requests+1;
 return true;
end $$;
