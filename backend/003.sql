-- Application transactions establish scope only after resolving the session.
do $$
declare relation text;
begin
 foreach relation in array array['records','files','revisions'] loop
  execute format('alter table %I enable row level security',relation);
  execute format('create policy clinic_scope on %I using (clinic = nullif(current_setting(''ayushma.clinic'', true), '''')::uuid) with check (clinic = nullif(current_setting(''ayushma.clinic'', true), '''')::uuid)',relation);
 end loop;
end $$;
