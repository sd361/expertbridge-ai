-- Explicitly deny direct clients even if a later change grants access to this table.
-- The private owner function checks auth.uid() before each read and write.
create policy practice_rpc_only on eb_private.practice_results as restrictive
 for all to anon,authenticated using (false) with check (false);
