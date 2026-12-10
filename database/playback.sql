-- Only the confirmed UserPlex administrator may read the current playback snapshot.
create or replace function public.userplex_playback()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare report jsonb;
begin
  if not exists (select 1 from auth.users where id=auth.uid()
    and lower(email)='fjvs1993@gmail.com' and email_confirmed_at is not null) then
    raise exception 'Acceso reservado' using errcode='42501';
  end if;
  select value into report from public.pulsoinfra_settings where id='plex-now';
  if report is null or report->>'status' is distinct from 'ok'
     or (report->>'at')::timestamptz < now()-interval '3 minutes' then
    return jsonb_build_object('status','unknown');
  end if;
  return jsonb_build_object('status','ok','at',report->>'at','sessions',
    (select coalesce(jsonb_agg(jsonb_build_object('user',s->>'user','title',s->>'title','state',s->>'state','route',case when s->>'route' in ('direct','relay') then s->>'route' else 'unknown' end)),'[]'::jsonb)
     from jsonb_array_elements(report->'sessions') s));
end $$;
revoke all on function public.userplex_playback() from public,anon,authenticated;
grant execute on function public.userplex_playback() to authenticated;
