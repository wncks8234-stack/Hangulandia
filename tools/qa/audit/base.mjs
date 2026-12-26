import {PGlite} from '@electric-sql/pglite';import fs from 'fs';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
export async function up(extra=[]){const db=new PGlite({extensions:{pgcrypto}});
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema vault;create schema storage;create schema extensions;create schema cron;create schema net;
create table auth.users(id uuid primary key,email text,created_at timestamptz default now(),raw_user_meta_data jsonb,last_sign_in_at timestamptz,raw_app_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claims',true)::jsonb->>'sub','')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims',true)::jsonb$$;create function auth.role() returns text language sql as $$select 'authenticated'$$;
create table vault.secrets(name text,secret text);create view vault.decrypted_secrets as select name,secret decrypted_secret from vault.secrets;
create function vault.create_secret(a text,b text default null,c text default null) returns uuid language sql as $$insert into vault.secrets values(b,a);select gen_random_uuid()$$;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);create table storage.objects(id uuid,bucket_id text,name text,metadata jsonb);
create table cron.job(jobid int,jobname text);create function cron.schedule(a text,b text,c text) returns bigint language sql as $$select 1::bigint$$;create function cron.unschedule(a text) returns boolean language sql as $$select true$$;
create function net.http_post(url text,headers jsonb default null,body jsonb default null,timeout_milliseconds int default 0) returns bigint language sql as $$select 1::bigint$$;`);
await db.exec(`create schema "관리";create function extensions.gen_random_bytes(n int) returns bytea language sql as $$select decode(repeat('ab',n),'hex')$$;`);
const D=(process.env.REPO||'/home/claude/audit')+'/supabase/migrations/';let bad=[];
for(const f of fs.readdirSync(D).sort()){if(process.env.UPTO&&f>process.env.UPTO)continue;if(f.startsWith('20261122'))await db.exec("alter table profiles add column if not exists terms_agreed_at timestamptz;alter table profiles add column if not exists marketing_email boolean not null default false;alter table profiles add column if not exists marketing_changed_at timestamptz;create function public.class_next_start(p_class text,p_now timestamptz default now()) returns timestamptz language sql as $$select null::timestamptz$$");let s=fs.readFileSync(D+f,'utf8').replace(/create extension[^;]*;/gi,'');try{await db.exec(s)}catch(e){bad.push(f+': '+e.message);try{await db.exec('rollback')}catch(_){}}}
return {db,bad}}
