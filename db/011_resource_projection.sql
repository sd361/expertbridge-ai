-- Keep anonymous callers out of the private schema, while exposing only the
-- deliberately public (published-only) projection through this fixed wrapper.
create or replace function public.eb_resources() returns jsonb language sql stable security definer set search_path='' as $$
 select eb_private.platform_resources()
$$;
revoke all on function eb_private.platform_resources() from anon;
revoke all on function public.eb_resources() from public,anon,authenticated;
grant execute on function public.eb_resources() to anon,authenticated;
notify pgrst,'reload schema';
