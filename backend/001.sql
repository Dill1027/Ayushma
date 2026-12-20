create table clinics(id uuid primary key default gen_random_uuid(), counters jsonb not null default '{}');
create table doctors(id uuid primary key default gen_random_uuid(), clinic uuid references clinics not null,email text unique not null,password text not null,secret text, pending text, unique(clinic,id));
create table sessions(token text primary key,doctor uuid references doctors not null,started timestamptz default now(),seen timestamptz default now());
create table records(
 clinic uuid not null references clinics,id uuid primary key default gen_random_uuid(),kind text not null,number text not null, data jsonb not null,version int not null default 1,
 created timestamptz default now(),updated timestamptz default now(),unique(clinic,id),unique(clinic,kind,number));
create unique index preferences on records(clinic) where kind='Settings';
create index browse on records(clinic,kind,created);
create table files(clinic uuid,id uuid primary key,content bytea not null,mime text not null,foreign key(clinic,id) references records(clinic,id));
create table audit(id uuid primary key default gen_random_uuid(),clinic uuid not null,doctor uuid not null,at timestamptz default now(),action text not null,record uuid,request uuid,unique(clinic,request),foreign key(clinic,doctor) references doctors(clinic,id),foreign key(clinic,record) references records(clinic,id));
create table revisions(clinic uuid,id uuid,version int,data jsonb,primary key(id,version),foreign key(clinic,id) references records(clinic,id));
alter table records add column "patient" uuid generated always as (nullif(data->>'patient','')::uuid) stored, add foreign key(clinic,"patient") references records(clinic,id);
alter table records add column "visit" uuid generated always as (nullif(data->>'visit','')::uuid) stored, add foreign key(clinic,"visit") references records(clinic,id);
alter table records add column "invoice" uuid generated always as (nullif(data->>'invoice','')::uuid) stored, add foreign key(clinic,"invoice") references records(clinic,id);
alter table records add column "medicine" uuid generated always as (nullif(data->>'medicine','')::uuid) stored, add foreign key(clinic,"medicine") references records(clinic,id);
alter table records add column "supplier" uuid generated always as (nullif(data->>'supplier','')::uuid) stored, add foreign key(clinic,"supplier") references records(clinic,id);
alter table records add column "treatment" uuid generated always as (nullif(data->>'treatment','')::uuid) stored, add foreign key(clinic,"treatment") references records(clinic,id);
alter table records add column "expense" uuid generated always as (nullif(data->>'expense','')::uuid) stored, add foreign key(clinic,"expense") references records(clinic,id);
alter table records add column "batchRef" uuid generated always as (nullif(data->>'batchRef','')::uuid) stored, add foreign key(clinic,"batchRef") references records(clinic,id);
