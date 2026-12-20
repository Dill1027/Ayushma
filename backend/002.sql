-- Additional constraints for the shared record store.
create index records_patient on records(clinic,patient);
create index records_invoice on records(clinic,invoice);
create index records_visit on records(clinic,visit);
create index records_medicine on records(clinic,medicine);
create index audit_recent on audit(clinic,at desc);
alter table records add constraint positive_version check(version>0),
 add constraint valid_balance check(kind<>'Batches' or ((data->>'remaining')::numeric between 0 and (data->>'quantity')::numeric)),
 add constraint valid_amount check(kind not in ('Payments','Refunds','Credits','Expenses') or (data->>'amount')::numeric>0);
create table if not exists schema_versions(version text primary key, applied timestamptz default now());
insert into schema_versions(version) values ('001'),('002') on conflict do nothing;
