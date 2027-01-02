// Disposable PostgreSQL fixture with the baseline product RLS policies.
// Synthetic identifiers only; never connect this test to production.
// Successful local fixture is not production approval. Never use a real database.
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
import fs from 'node:fs';
const sql = (name)=>fs.readFileSync('BIZBOX_V26_3_MIGRATION_19'+name+'.sql','utf8');
const db = new PGlite();
try{
await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY,email text);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS 'SELECT NULL::uuid';
CREATE TABLE public.v14_organizations(id uuid PRIMARY KEY,slug text UNIQUE NOT NULL,legal_name text NOT NULL,org_type text NOT NULL);
CREATE TABLE public.v14_organization_memberships(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),org_id uuid REFERENCES public.v14_organizations, user_id uuid, status text,role_code text);
CREATE TABLE public.v14_products(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),org_id uuid REFERENCES public.v14_organizations,sku text,slug text,base_price_vnd bigint);
CREATE TABLE public.v14_inventory(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),org_id uuid REFERENCES public.v14_organizations, product_id uuid REFERENCES public.v14_products, warehouse_code text,quantity_on_hand integer);
CREATE TABLE public.v14_product_variants(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),org_id uuid REFERENCES public.v14_organizations,product_id uuid REFERENCES public.v14_products,variant_sku text,price_vnd bigint);
CREATE TABLE public.v26_business_websites(id uuid PRIMARY KEY,org_id uuid REFERENCES public.v14_organizations, plan text);
CREATE UNIQUE INDEX uq_v26_websites_org_free_plan ON public.v26_business_websites(org_id) WHERE plan='free';
CREATE TABLE public.v26_nexo_org_connections(org_id uuid,connector_id text CHECK (connector_id IN ('nexo-one','nexo-erp','vinaoffice','socivi','vietsource','viecai','ntrip','nestra')),live_sync_enabled boolean DEFAULT false CHECK (live_sync_enabled=false),cross_domain_token_sharing boolean DEFAULT false CHECK(cross_domain_token_sharing=false));
CREATE FUNCTION public.v14_is_platform_admin() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
CREATE FUNCTION public.v14_set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at=now(); RETURN NEW; END $$;
CREATE FUNCTION public.v26_block_audit_mutation() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'v26_website_audit_logs is append-only'; END $$;
`);
const org='11111111-1111-4111-8111-111111111101';
const actor='22222222-2222-4222-8222-222222222202';
const member='33333333-3333-4333-8333-333333333303';
const ag='44444444-4444-4444-8444-444444444404';
const roar='55555555-5555-4555-8555-555555555505';
const loc='66666666-6666-4666-8666-666666666606';
const ext='77777777-7777-4777-8777-777777777707';
const owner='99999999-9999-4999-8999-999999999909';
const admin='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
await db.exec(`
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT coalesce(nullif(current_setting('request.jwt.claim.sub',true),''),nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid
$$;
GRANT USAGE ON SCHEMA auth TO authenticated, anon;
ALTER TABLE public.v14_products ADD COLUMN moderation_status text DEFAULT 'draft', ADD COLUMN owner_approved boolean NOT NULL DEFAULT false;
CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
CREATE OR REPLACE FUNCTION public.v14_is_platform_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT EXISTS (SELECT 1 FROM public.v14_organization_memberships WHERE user_id=auth.uid() AND status='active' AND role_code IN ('platform_admin','super_admin'))
$$;
CREATE FUNCTION public.bizbox_is_platform_admin_aal2() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,auth AS $$
 SELECT auth.uid() IS NOT NULL AND COALESCE(auth.jwt()->>'aal','aal1')='aal2'
 AND EXISTS (SELECT 1 FROM public.v14_organization_memberships m JOIN public.v14_organizations o ON o.id=m.org_id
 WHERE m.user_id=auth.uid() AND m.status='active' AND m.role_code IN ('super_admin','platform_admin') AND o.slug='bizbox-platform')
$$;
REVOKE ALL ON FUNCTION public.bizbox_is_platform_admin_aal2() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.bizbox_is_platform_admin_aal2() TO authenticated;
CREATE FUNCTION public.v14_current_user_org_ids() RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT org_id FROM public.v14_organization_memberships WHERE user_id=auth.uid() AND status='active'
$$;
ALTER TABLE public.v14_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v14_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v14_product_variants ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.v14_inventory,public.v14_product_variants TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.v14_products TO authenticated;
GRANT SELECT ON public.v14_products, public.v14_product_variants TO anon;
CREATE POLICY v14_products_public_or_tenant ON public.v14_products
 FOR SELECT USING (moderation_status = 'approved' OR org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());
CREATE POLICY v14_products_tenant_write ON public.v14_products
 FOR ALL USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
 WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());
`);
const results=await db.exec(sql('_DRY_RUN'));
const rows=results.flatMap(r=>r.rows);
const checks=rows.filter(r=>r.test_name);
const assert = (condition,message)=>{if(!condition) throw Error(message)};
assert(checks.length===37 && checks.every(r=>r.status==='PASS'),'standalone dry-run failed');
assert(rows.some(r=>r.migration_status==='HOLD'),'missing explicit HOLD status');
const count=async()=>Number((await db.query("SELECT count(*) FROM pg_tables WHERE tablename LIKE 'v26_3_%'")).rows[0].count);
assert(await count()===0,'dry-run persisted new tables');
console.log('PASS standalone 37/37 and zero persisted new tables');
await db.exec(sql(''));
// Reproduce the existing active platform-admin + signed AAL2 contract with a
// synthetic member who also has brand_editor scope. Do not add moderator grants.
await db.exec(`
BEGIN;
INSERT INTO public.v14_organizations(id,slug,legal_name,org_type) VALUES
 ('11111111-1111-4111-8111-111111111101','synthetic-brand','Synthetic','business'),
 ('22222222-2222-4222-8222-222222222202','bizbox-platform','Synthetic platform','platform');
INSERT INTO public.v14_organization_memberships(id,org_id,user_id,status,role_code) VALUES
 ('33333333-3333-4333-8333-333333333303','11111111-1111-4111-8111-111111111101','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1','active','distributor'),
 ('44444444-4444-4444-8444-444444444404','22222222-2222-4222-8222-222222222202','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1','active','platform_admin');
INSERT INTO public.v26_3_org_brands(id,org_id,brand_code,slug,brand_name) VALUES
 ('55555555-5555-4555-8555-555555555505','11111111-1111-4111-8111-111111111101','TEST','test','Synthetic brand');
INSERT INTO public.v26_3_membership_scopes(org_id,membership_id,scope_type,brand_id,scope_role) VALUES
 ('11111111-1111-4111-8111-111111111101','33333333-3333-4333-8333-333333333303','brand','55555555-5555-4555-8555-555555555505','brand_editor');
INSERT INTO public.v14_products(id,org_id,brand_id,sku,slug,base_price_vnd,moderation_status,owner_approved) VALUES
 ('66666666-6666-4666-8666-666666666606','11111111-1111-4111-8111-111111111101','55555555-5555-4555-8555-555555555505','AAL','aal',1000,'draft',false);
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims='{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1","role":"authenticated","aal":"aal1"}';
DO $$ BEGIN
 BEGIN
  UPDATE public.v14_products SET moderation_status='approved' WHERE id='66666666-6666-4666-8666-666666666606';
  RAISE EXCEPTION 'AAL1 unexpectedly succeeded';
 EXCEPTION WHEN insufficient_privilege THEN
  IF SQLERRM NOT LIKE 'BRAND_EDITOR_DRAFT_ONLY:%' THEN RAISE; END IF;
 END;
END $$;
-- A caller-provided role string must not bypass the actual DB-role guard.
SET LOCAL request.jwt.claims='{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1","role":"service_role","aal":"aal1"}';
DO $$ BEGIN
 BEGIN
  UPDATE public.v14_products SET moderation_status='approved' WHERE id='66666666-6666-4666-8666-666666666606';
  RAISE EXCEPTION 'Role string unexpectedly bypassed DB role';
 EXCEPTION WHEN insufficient_privilege THEN
  IF SQLERRM NOT LIKE 'BRAND_EDITOR_DRAFT_ONLY:%' THEN RAISE; END IF;
 END;
END $$;
SET LOCAL request.jwt.claims='{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1","role":"authenticated","aal":"aal2"}';
`);
const restoredAdmin=await db.exec("UPDATE public.v14_products SET moderation_status='approved',owner_approved=true WHERE id='66666666-6666-4666-8666-666666666606'");
assert(restoredAdmin[0].affectedRows===1,'existing verified AAL2 admin moderation path blocked');
console.log('PASS editor with platform role denied at AAL1; forged role string denied; existing AAL2 approval permitted');
await db.exec("RESET ROLE; GRANT SELECT,UPDATE ON public.v14_products TO service_role; SET LOCAL ROLE service_role;");
const restoredService=await db.exec("UPDATE public.v14_products SET moderation_status='draft',owner_approved=false WHERE id='66666666-6666-4666-8666-666666666606'");
assert(restoredService[0].affectedRows===1,'trusted service_role moderation path blocked');
console.log('PASS trusted service-role path preserved (application auth remains separate HOLD)');
await db.exec('ROLLBACK');
await db.exec(sql('_ROLLBACK'));
assert(await count()===0,'empty rollback did not restore schema');
console.log('PASS empty rollback');
await db.exec(sql(''));
await db.exec("INSERT INTO public.v26_nexo_org_connections(org_id,connector_id) VALUES ('11111111-1111-4111-8111-111111111101','nexa')");
try{await db.exec(sql('_ROLLBACK'));throw Error('unsafe rollback succeeded')}catch(e){if(!e.message.includes('ROLLBACK_ABORT_DATA_PRESENT'))throw e; console.log('PASS new connector rollback refused')}
await db.exec('ROLLBACK');
await db.exec("DELETE FROM public.v26_nexo_org_connections WHERE connector_id='nexa'");
await db.exec("INSERT INTO public.v14_organizations(id,slug,legal_name,org_type) VALUES ('11111111-1111-4111-8111-111111111101','test','test','business'); INSERT INTO public.v26_3_hierarchy_audit_logs(org_id,actor_role,action,outcome) VALUES ('11111111-1111-4111-8111-111111111101','test','test','allowed')");
try{await db.exec(sql('_ROLLBACK'));throw Error('unsafe rollback succeeded')}catch(e){if(!e.message.includes('ROLLBACK_ABORT_DATA_PRESENT'))throw e; console.log('PASS audit data rollback refused')}
await db.exec('ROLLBACK');
assert(await count()===6,'refused rollback removed data schema');
console.log('HOLD full production gate; only isolated synthetic tests passed');
}catch(e){console.error('ERROR',e.code,e.message,e.detail);process.exitCode=1}finally{await db.close()}
