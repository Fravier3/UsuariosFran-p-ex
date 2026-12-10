-- Only the confirmed UserPlex administrator may read the current playback snapshot.
create or replace function public.userplex_connection()
returns table(service text,status text,checked_at timestamptz) language plpgsql stable security definer set search_path = ''
as $$

begin
  if not exists (select 1 from auth.users where id=auth.uid()
    and lower(email)='fjvs1993@gmail.com' and email_confirmed_at is not null) then
    raise exception 'Acceso reservado' using errcode='42501';
  end if;
  return query select n.id, case when s.at is null then 'pending' when s.at<now()-interval '7 minutes' then 'stale' when s.ok then 'up' else 'down' end,s.at from (values ('vps'),('wg'),('pc')) n(id) left join lateral(select a.at,a.ok from public.pulsoinfra_samples a where a.node=n.id order by a.at desc limit 1)s on true;
end $$;
revoke all on function public.userplex_connection() from public,anon,authenticated;
grant execute on function public.userplex_connection() to authenticated;
