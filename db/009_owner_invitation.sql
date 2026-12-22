-- Optional initial setup from the owner's private Site. Provision the single
-- invitation out of band. No account, address or invitation is in this file.
create table eb_private.owner_invitation (
 singleton boolean primary key default true check(singleton),
 address_digest bytea not null check(octet_length(address_digest)=32),
 ticket_digest bytea not null check(octet_length(ticket_digest)=32),
 issued_at timestamptz not null default now(),
 expires_at timestamptz not null,
 check(expires_at > issued_at and expires_at <= issued_at + interval '14 days')
);
alter table eb_private.owner_invitation enable row level security;
revoke all on eb_private.owner_invitation from public,anon,authenticated;
create policy invitation_is_private on eb_private.owner_invitation as restrictive
 for all to anon,authenticated using(false) with check(false);

-- A fresh password session, the intended confirmed email and the independent
-- server-side invitation are all required. Neither login nor signup grants a role.
create function eb_private.accept_owner_invitation(ticket text) returns boolean
 language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); address text;
begin
 if actor is null or ticket is null or length(ticket)<>64 or ticket !~ '^[a-f0-9]{64}$'
    or not coalesce((auth.jwt()->'amr') @> '[{"method":"password"}]'::jsonb,false)
    or exists(select from eb_private.operators where user_id=actor or access_level='owner')
 then return false; end if;
 select lower(btrim(u.email)) into address
 from auth.users u join auth.sessions s on s.user_id=u.id
 where u.id=actor and s.id=(auth.jwt()->>'session_id')::uuid
   and s.created_at>now()-interval '15 minutes'
   and (s.not_after is null or s.not_after>now())
   and u.email_confirmed_at is not null and u.confirmation_sent_at is not null
   and u.email_confirmed_at>=u.confirmation_sent_at
   and coalesce(u.email_change,'')='' and not u.is_anonymous and u.deleted_at is null
   and (u.banned_until is null or u.banned_until<now())
 for update of u;
 if address is null or address='' then return false; end if;
 delete from eb_private.owner_invitation i
 where i.singleton and i.expires_at>now() and i.issued_at<=now()
   and i.address_digest=sha256(convert_to(address,'UTF8'))
   and i.ticket_digest=sha256(convert_to(ticket,'UTF8'));
 if not found then return false; end if;
 -- Existing verified-UID checks and the single-owner constraint still apply.
 -- Any failure rolls back the invitation consumption as well.
 perform eb_private.activate_first_owner(actor);
 return true;
end $$;
revoke all on function eb_private.accept_owner_invitation(text) from public,anon,authenticated;
grant execute on function eb_private.accept_owner_invitation(text) to authenticated;
create function public.eb_accept_owner(ticket text) returns boolean
 language sql security invoker set search_path='' as $$
 select eb_private.accept_owner_invitation(ticket)
$$;
revoke all on function public.eb_accept_owner(text) from public,anon,authenticated;
grant execute on function public.eb_accept_owner(text) to authenticated;
