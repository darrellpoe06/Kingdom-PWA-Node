-- The hosted service's own shapes that the migrations expect, for scripts/full-db-ci.sh. Never applied to a real database.
CREATE SCHEMA IF NOT EXISTS extensions; CREATE EXTENSION IF NOT EXISTS pgcrypto SCHEMA extensions;
CREATE TABLE auth.identities (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE, provider text, provider_id text, identity_data jsonb, updated_at timestamptz, email text GENERATED ALWAYS AS (lower(identity_data->>'email')) STORED, UNIQUE(provider_id, provider));
ALTER TABLE auth.users ADD COLUMN IF NOT EXISTS raw_user_meta_data jsonb, ADD COLUMN IF NOT EXISTS raw_app_meta_data jsonb, ADD COLUMN IF NOT EXISTS last_sign_in_at timestamptz, ADD COLUMN IF NOT EXISTS banned_until timestamptz, ADD COLUMN IF NOT EXISTS deleted_at timestamptz, ADD COLUMN IF NOT EXISTS confirmed_at timestamptz;
CREATE UNIQUE INDEX users_email_key ON auth.users(email);
CREATE SCHEMA IF NOT EXISTS storage;
CREATE TABLE storage.buckets(id text primary key,name text,owner uuid,created_at timestamptz default now(),updated_at timestamptz,public boolean,file_size_limit bigint,allowed_mime_types text[]);
CREATE TABLE storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text,owner uuid,created_at timestamptz default now(),updated_at timestamptz,metadata jsonb);
CREATE FUNCTION storage.foldername(name text) RETURNS text[] LANGUAGE sql AS $$ select string_to_array(name,'/') $$;
CREATE FUNCTION storage.filename(name text) RETURNS text LANGUAGE sql AS $$ select name $$;
CREATE FUNCTION storage.extension(name text) RETURNS text LANGUAGE sql AS $$ select name $$;
CREATE PUBLICATION supabase_realtime;
CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ select nullif(current_setting('request.jwt.claims',true)::json->>'role','') $$;
DO $r$ BEGIN CREATE ROLE supabase_admin SUPERUSER; CREATE ROLE supabase_auth_admin; CREATE ROLE authenticator; EXCEPTION WHEN duplicate_object THEN NULL; END $r$;
GRANT USAGE ON SCHEMA extensions TO PUBLIC;
ALTER DATABASE full_db_ci SET search_path = public, extensions;
