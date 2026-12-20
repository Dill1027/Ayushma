-- Run as migration owner with psql -v runtime=your_runtime_role -f ops/grants.sql
select current_schema() as target_schema \gset
grant usage on schema :"target_schema" to :"runtime";
grant select on clinics,doctors,sessions,records,files,audit to :"runtime";
grant insert on sessions,records,files,audit,revisions to :"runtime";
grant update (counters) on clinics to :"runtime";
grant update (password,secret,pending) on doctors to :"runtime";
grant update (seen) on sessions to :"runtime";
grant update (data,version,updated) on records to :"runtime";
grant delete on sessions to :"runtime";
