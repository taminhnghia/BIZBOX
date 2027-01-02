// Isolated synthetic PostgreSQL fixture, NOT the full production schema.
// Run with PGLITE_MODULE pointing to an installed @electric-sql/pglite ESM entry.
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
import fs from 'node:fs';
const sql = (name)=>fs.readFileSync('BIZBOX_V26_3_MIGRATION_19'+name+'.sql','utf8');
const db = new PGlite();
try{
await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS 'SELECT NULL::uuid';
CREATE TABLE public.v14_organizations(id uuid PRIMARY KEY,slug text UNIQUE NOT NULL,legal_name text NOT NULL,org_type text NOT NULL);
CREATE TABLE public.v14_organization_memberships(id uuid PRIMARY KEY,org_id uuid REFERENCES public.v14_organizations, user_id uuid, status text,role_code text);
CREATE TABLE public.v14_products(id uuid PRIMARY KEY,org_id uuid REFERENCES public.v14_organizations);
CREATE TABLE public.v14_inventory(id uuid PRIMARY KEY,org_id uuid REFERENCES public.v14_organizations);
CREATE TABLE public.v26_business_websites(id uuid PRIMARY KEY,org_id uuid REFERENCES public.v14_organizations, plan text);
CREATE UNIQUE INDEX uq_v26_websites_org_free_plan ON public.v26_business_websites(org_id) WHERE plan='free';
CREATE TABLE public.v26_nexo_org_connections(org_id uuid,connector_id text CHECK (connector_id IN ('nexo-one','nexo-erp','vinaoffice','socivi','vietsource','viecai','ntrip','nestra')),live_sync_enabled boolean DEFAULT false CHECK (live_sync_enabled=false),cross_domain_token_sharing boolean DEFAULT false CHECK(cross_domain_token_sharing=false));
CREATE FUNCTION public.v14_is_platform_admin() RETURNS boolean LANGUAGE sql STABLE AS 'SELECT false';
CREATE FUNCTION public.v14_set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at=now(); RETURN NEW; END $$;
CREATE FUNCTION public.v26_block_audit_mutation() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'v26_website_audit_logs is append-only'; END $$;
`);
const count = async()=>Number((await db.query("SELECT count(*) FROM pg_tables WHERE schemaname='public' AND tablename LIKE 'v26_3_%'")).rows[0].count);
const res=await db.exec(sql('_DRY_RUN'));
console.log('dryrun result', res.flatMap(x=>x.rows));
if(await count()!==0) throw Error('dry run persisted schema');
console.log('PASS dry run reverted schema');
await db.exec(sql('')); if(await count()!==6) throw Error('apply failed');
await db.exec(sql('_ROLLBACK')); if(await count()!==0) throw Error('rollback failed');
console.log('PASS empty rollback restored schema');
await db.exec(sql(''));
await db.exec("INSERT INTO public.v26_nexo_org_connections(org_id,connector_id) VALUES ('11111111-1111-4111-8111-111111111101','nexa')");
try{await db.exec(sql('_ROLLBACK'));throw Error('unsafe rollback succeeded')}catch(e){if(!e.message.includes('ROLLBACK_ABORT'))throw e; console.log('PASS rollback refused new connector',e.message)}
await db.exec('ROLLBACK');
await db.exec("DELETE FROM public.v26_nexo_org_connections WHERE connector_id='nexa'");
await db.exec("INSERT INTO public.v14_organizations VALUES ('11111111-1111-4111-8111-111111111101','test','test','business',NULL); INSERT INTO public.v26_3_hierarchy_audit_logs(org_id,actor_role,action,outcome) VALUES ('11111111-1111-4111-8111-111111111101','test','test','allowed')");
try{await db.exec(sql('_ROLLBACK'));throw Error('unsafe rollback succeeded')}catch(e){if(!e.message.includes('ROLLBACK_ABORT'))throw e; console.log('PASS rollback refused audit rows',e.message)}
await db.exec('ROLLBACK');
if(await count()!==6) throw Error('guard dropped schema');
console.log('PASS refused rollback preserved tables');
}catch(e){console.error('ERROR',e.message,e.detail);process.exitCode=1}finally{await db.close()}
