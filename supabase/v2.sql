create schema if not exists cloudpath;
revoke all on schema cloudpath from public;
create table if not exists cloudpath.records (
 id text primary key, owner text not null, kind text not null, status text not null,
 data jsonb not null, updated timestamptz default now()
);
create index if not exists records_owner on cloudpath.records(owner,kind);
create table if not exists cloudpath.attempts (
 id text primary key, owner text not null, payload jsonb not null
);
create index if not exists attempts_owner on cloudpath.attempts(owner);
