-- =============================================================================
-- BIZBOX V22.1 — ATOMIC PRODUCTION PERSISTENCE, RPC TRANSACTIONS & DIRECTORY SEARCH
-- File: supabase/migrations/20261229_v22_1_atomic_persistence_and_directory.sql
--
-- SAFETY GUARANTEES:
--   1. 100% additive & idempotent (safe to re-run without destroying data).
--   2. Requires 20261228_v22_directory_taxonomy_import_claim.sql applied first.
--   3. All write RPCs execute inside a single PostgreSQL transaction with
--      row-level locking (FOR UPDATE), unique constraints & audit logging.
--   4. Zero fabricated business data, zero fake admins, zero live payments.
--   5. Batch-scoped rollback strictly protects CLAIMED / OWNER_APPROVED_REAL
--      records and organizations outside the target import batch.
--   6. Private RPCs revoke EXECUTE from PUBLIC, anon, and authenticated;
--      callable strictly by server-side service_role only.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS unaccent;

-- 1. Additive audit/rollback metadata on v22_import_batches & province aliases
ALTER TABLE public.v22_import_batches
  ADD COLUMN IF NOT EXISTS source_namespace TEXT NOT NULL DEFAULT 'mrdot_pilot_01',
  ADD COLUMN IF NOT EXISTS created_org_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_org_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS skipped_duplicate_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS review_held_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rolled_back_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS rolled_back_by UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS rollback_note TEXT;

ALTER TABLE public.v22_provinces
  ADD COLUMN IF NOT EXISTS legacy_aliases JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS source_version TEXT NOT NULL DEFAULT 'vn-admin-baseline-2025';

-- Verified legacy aliases (for accent-insensitive & old-name search only; zero fabricated coordinates)
UPDATE public.v22_provinces SET legacy_aliases = '["sai gon","saigon","tp.hcm","tphcm","hcm","ho chi minh"]'::jsonb WHERE code = 'VN-HCM';
UPDATE public.v22_provinces SET legacy_aliases = '["ha noi","hn","hanoi"]'::jsonb WHERE code = 'VN-HN';
UPDATE public.v22_provinces SET legacy_aliases = '["da nang","dn","danang"]'::jsonb WHERE code = 'VN-DN';
UPDATE public.v22_provinces SET legacy_aliases = '["hai phong","hp","haiphong"]'::jsonb WHERE code = 'VN-HP';
UPDATE public.v22_provinces SET legacy_aliases = '["can tho","ct","cantho"]'::jsonb WHERE code = 'VN-CT';
UPDATE public.v22_provinces SET legacy_aliases = '["binh duong","bd"]'::jsonb WHERE code = 'VN-BD';
UPDATE public.v22_provinces SET legacy_aliases = '["dong nai","bien hoa"]'::jsonb WHERE code = 'VN-DNA';
UPDATE public.v22_provinces SET legacy_aliases = '["hue","thua thien hue"]'::jsonb WHERE code = 'VN-TTH';
UPDATE public.v22_provinces SET legacy_aliases = '["vung tau","ba ria","ba ria vung tau","brvt"]'::jsonb WHERE code = 'VN-BRVT';
UPDATE public.v22_provinces SET legacy_aliases = '["nha trang","khanh hoa"]'::jsonb WHERE code = 'VN-KH';
UPDATE public.v22_provinces SET legacy_aliases = '["toan quoc","nationwide","vietnam","vn"]'::jsonb WHERE code = 'VN-ALL';

-- Ensure composite lookup index for cold-start idempotent dedupe
CREATE INDEX IF NOT EXISTS idx_v14_orgs_import_batch_id
  ON public.v14_organizations (import_batch_id)
  WHERE import_batch_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_v14_orgs_domain_name_norm
  ON public.v14_organizations (domain_normalized, name_normalized)
  WHERE domain_normalized IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_v22_org_cs_sphere ON public.v22_org_contact_spheres (contact_sphere_id, org_id);
CREATE INDEX IF NOT EXISTS idx_v22_org_pt_team ON public.v22_org_power_teams (power_team_id, org_id);
CREATE INDEX IF NOT EXISTS idx_v22_org_areas_prov ON public.v22_org_service_areas (province_code, org_id);
CREATE INDEX IF NOT EXISTS idx_v22_org_ind_code ON public.v22_org_industries (industry_code, org_id);

-- 2. Database-layer safeguard: non-admin owners cannot self-approve claim, verification or publish status
CREATE OR REPLACE FUNCTION public.v22_1_protect_org_governance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
BEGIN
  -- Trusted backend service_role or platform_admin may mutate lifecycle fields
  IF v_role = 'service_role' OR current_user IN ('postgres', 'supabase_admin') OR public.v14_is_platform_admin() THEN
    RETURN NEW;
  END IF;

  -- Non-admin direct PostgREST updates cannot escalate governance statuses
  IF NEW.claim_status IS DISTINCT FROM OLD.claim_status THEN
    RAISE EXCEPTION 'Forbidden: claim_status can only be changed by platform_admin or server RPC.';
  END IF;
  IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
    RAISE EXCEPTION 'Forbidden: verification_status can only be changed by platform_admin or server RPC.';
  END IF;
  IF NEW.data_check_status IS DISTINCT FROM OLD.data_check_status THEN
    RAISE EXCEPTION 'Forbidden: data_check_status can only be changed by platform_admin or server RPC.';
  END IF;
  IF NEW.data_classification IS DISTINCT FROM OLD.data_classification THEN
    RAISE EXCEPTION 'Forbidden: data_classification can only be changed by platform_admin or server RPC.';
  END IF;
  IF NEW.directory_status = 'PUBLISHED' AND OLD.directory_status IS DISTINCT FROM 'PUBLISHED' THEN
    RAISE EXCEPTION 'Forbidden: owners must submit PENDING_PUBLISH_REVIEW; only platform_admin can publish.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_v22_1_protect_org_governance ON public.v14_organizations;
CREATE TRIGGER trg_v22_1_protect_org_governance
  BEFORE UPDATE ON public.v14_organizations
  FOR EACH ROW EXECUTE FUNCTION public.v22_1_protect_org_governance();

-- 3. Accent-insensitive Vietnamese text helper (immutable wrapper safe for queries)
CREATE OR REPLACE FUNCTION public.v22_1_fold_text(p_text TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT trim(regexp_replace(
    lower(public.unaccent(translate(COALESCE(p_text, ''), 'đĐ', 'dD'))),
    '[^a-z0-9]+',
    ' ',
    'g'
  ));
$$;

-- 4. Public Directory N:N Search RPC with TRUE database-side pagination & taxonomy joins
CREATE OR REPLACE FUNCTION public.v22_1_search_public_directory(
  p_q TEXT DEFAULT '',
  p_contact_sphere TEXT DEFAULT 'all',
  p_power_team TEXT DEFAULT 'all',
  p_industry TEXT DEFAULT 'all',
  p_province TEXT DEFAULT 'all',
  p_verified_only BOOLEAN DEFAULT FALSE,
  p_sort TEXT DEFAULT 'updated_desc',
  p_page INTEGER DEFAULT 1,
  p_page_size INTEGER DEFAULT 20
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_page INTEGER := GREATEST(1, COALESCE(p_page, 1));
  v_size INTEGER := GREATEST(1, LEAST(100, COALESCE(p_page_size, 20)));
  v_offset INTEGER := (v_page - 1) * v_size;
  v_q_fold TEXT := public.v22_1_fold_text(p_q);
  v_prov_fold TEXT := public.v22_1_fold_text(p_province);
  v_ind_fold TEXT := public.v22_1_fold_text(p_industry);
  v_total BIGINT := 0;
  v_items JSONB := '[]'::jsonb;
BEGIN
  WITH base AS (
    SELECT
      d.org_id,
      d.slug,
      d.trading_name,
      d.legal_name,
      d.province,
      d.city,
      d.service_areas,
      d.website,
      d.public_hotline,
      d.public_email,
      d.public_tax_id,
      d.logo_path,
      d.cover_path,
      COALESCE(d.description_i18n->>'vi', '') AS description_vi,
      d.data_classification,
      d.data_check_status,
      d.claim_status,
      d.directory_status,
      d.catalog_owner_approved,
      d.is_demo,
      d.updated_at,
      COALESCE(
        (SELECT jsonb_agg(DISTINCT cs.code ORDER BY cs.code)
         FROM public.v22_org_contact_spheres ocs
         JOIN public.v22_contact_spheres cs ON cs.id = ocs.contact_sphere_id
         WHERE ocs.org_id = d.org_id),
        '[]'::jsonb
      ) AS contact_sphere_codes,
      COALESCE(
        (SELECT jsonb_agg(DISTINCT pt.code ORDER BY pt.code)
         FROM public.v22_org_power_teams opt
         JOIN public.v22_power_teams pt ON pt.id = opt.power_team_id
         WHERE opt.org_id = d.org_id),
        '[]'::jsonb
      ) AS power_team_codes,
      COALESCE(
        (SELECT jsonb_agg(DISTINCT COALESCE(oi.industry_label_vi, oi.industry_code))
         FROM public.v22_org_industries oi
         WHERE oi.org_id = d.org_id),
        '[]'::jsonb
      ) AS industry_labels
    FROM public.v22_public_business_directory d
    WHERE
      (NOT COALESCE(p_verified_only, FALSE) OR d.data_check_status = 'KYC_VERIFIED' OR d.claim_status = 'CLAIMED')
      AND (
        COALESCE(p_contact_sphere, 'all') IN ('', 'all')
        OR EXISTS (
          SELECT 1
          FROM public.v22_org_contact_spheres ocs
          JOIN public.v22_contact_spheres cs ON cs.id = ocs.contact_sphere_id
          WHERE ocs.org_id = d.org_id
            AND (cs.code = p_contact_sphere OR cs.slug = p_contact_sphere)
        )
      )
      AND (
        COALESCE(p_power_team, 'all') IN ('', 'all')
        OR EXISTS (
          SELECT 1
          FROM public.v22_org_power_teams opt
          JOIN public.v22_power_teams pt ON pt.id = opt.power_team_id
          WHERE opt.org_id = d.org_id
            AND (pt.code = p_power_team OR pt.slug = p_power_team)
        )
      )
      AND (
        v_ind_fold IN ('', 'all')
        OR EXISTS (
          SELECT 1
          FROM public.v22_org_industries oi
          WHERE oi.org_id = d.org_id
            AND (
              public.v22_1_fold_text(oi.industry_code) LIKE '%' || v_ind_fold || '%'
              OR public.v22_1_fold_text(COALESCE(oi.industry_label_vi, '')) LIKE '%' || v_ind_fold || '%'
            )
        )
      )
      AND (
        v_prov_fold IN ('', 'all')
        OR public.v22_1_fold_text(COALESCE(d.province, '')) LIKE '%' || v_prov_fold || '%'
        OR public.v22_1_fold_text(COALESCE(d.city, '')) LIKE '%' || v_prov_fold || '%'
        OR EXISTS (
          SELECT 1
          FROM public.v22_org_service_areas osa
          JOIN public.v22_provinces pv ON pv.code = osa.province_code
          WHERE osa.org_id = d.org_id
            AND (
              pv.code = 'VN-ALL'
              OR upper(pv.code) = upper(p_province)
              OR public.v22_1_fold_text(pv.name_vi) LIKE '%' || v_prov_fold || '%'
              OR public.v22_1_fold_text(pv.name_en) LIKE '%' || v_prov_fold || '%'
              OR EXISTS (
                SELECT 1 FROM jsonb_array_elements_text(pv.legacy_aliases) al
                WHERE public.v22_1_fold_text(al) = v_prov_fold
              )
            )
        )
        OR EXISTS (
          SELECT 1
          FROM jsonb_array_elements_text(COALESCE(d.service_areas, '[]'::jsonb)) sa
          WHERE public.v22_1_fold_text(sa) IN ('toan quoc', 'nationwide')
             OR public.v22_1_fold_text(sa) LIKE '%' || v_prov_fold || '%'
        )
      )
  ),
  searched AS (
    SELECT *
    FROM base b
    WHERE
      v_q_fold = ''
      OR public.v22_1_fold_text(b.trading_name) LIKE '%' || v_q_fold || '%'
      OR public.v22_1_fold_text(COALESCE(b.legal_name, '')) LIKE '%' || v_q_fold || '%'
      OR public.v22_1_fold_text(COALESCE(b.province, '')) LIKE '%' || v_q_fold || '%'
      OR public.v22_1_fold_text(COALESCE(b.description_vi, '')) LIKE '%' || v_q_fold || '%'
      OR public.v22_1_fold_text(b.industry_labels::text) LIKE '%' || v_q_fold || '%'
      OR EXISTS (
        SELECT 1
        FROM public.v14_products pr
        WHERE pr.org_id = b.org_id
          AND b.catalog_owner_approved = TRUE
          AND pr.owner_approved = TRUE
          AND pr.moderation_status = 'approved'
          AND public.v22_1_fold_text(COALESCE(pr.title_i18n->>'vi', '') || ' ' || COALESCE(pr.description_i18n->>'vi', '')) LIKE '%' || v_q_fold || '%'
      )
  ),
  counted AS (
    SELECT COUNT(*)::bigint AS total_cnt FROM searched
  ),
  paged AS (
    SELECT *
    FROM searched
    ORDER BY
      CASE WHEN p_sort = 'name_asc' THEN trading_name END ASC,
      CASE WHEN p_sort = 'name_desc' THEN trading_name END DESC,
      updated_at DESC
    LIMIT v_size OFFSET v_offset
  )
  SELECT
    (SELECT total_cnt FROM counted),
    COALESCE(
      (SELECT jsonb_agg(jsonb_build_object(
        'orgId', p.org_id,
        'slug', p.slug,
        'tradingName', p.trading_name,
        'legalName', p.legal_name,
        'province', p.province,
        'city', p.city,
        'serviceAreas', p.service_areas,
        'contactSphereCodes', p.contact_sphere_codes,
        'powerTeamCodes', p.power_team_codes,
        'industryLabels', p.industry_labels,
        'website', p.website,
        'publicHotline', p.public_hotline,
        'publicEmail', p.public_email,
        'publicTaxId', p.public_tax_id,
        'logoPath', p.logo_path,
        'coverPath', p.cover_path,
        'descriptionVi', p.description_vi,
        'dataClassification', p.data_classification,
        'dataCheckStatus', p.data_check_status,
        'claimStatus', p.claim_status,
        'directoryStatus', p.directory_status,
        'catalogOwnerApproved', p.catalog_owner_approved,
        'isDemo', p.is_demo,
        'updatedAt', p.updated_at
      )) FROM paged p),
      '[]'::jsonb
    )
  INTO v_total, v_items;

  RETURN jsonb_build_object(
    'items', v_items,
    'total', v_total,
    'page', v_page,
    'pageSize', v_size
  );
END;
$$;

-- 5. Admin Organization Snapshot RPC (for persistent dedupe, admin panel & audit)
CREATE OR REPLACE FUNCTION public.v22_1_admin_list_orgs(
  p_limit INTEGER DEFAULT 500,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(jsonb_agg(row_json ORDER BY updated_at DESC), '[]'::jsonb)
  FROM (
    SELECT
      o.updated_at,
      jsonb_build_object(
        'id', o.id,
        'slug', o.slug,
        'externalId', (
          SELECT esi.external_id FROM public.v22_external_source_identities esi
          WHERE esi.org_id = o.id ORDER BY esi.created_at ASC LIMIT 1
        ),
        'sourceNamespace', COALESCE((
          SELECT esi.source_namespace FROM public.v22_external_source_identities esi
          WHERE esi.org_id = o.id ORDER BY esi.created_at ASC LIMIT 1
        ), 'mrdot_pilot_01'),
        'tradingName', COALESCE(o.trading_name, o.legal_name),
        'legalName', o.legal_name,
        'legalNameVerified', o.legal_name_verified,
        'nameNormalized', COALESCE(o.name_normalized, public.v22_1_fold_text(COALESCE(o.trading_name, o.legal_name))),
        'taxId', o.tax_id,
        'taxIdNormalized', o.tax_id_normalized,
        'website', p.website,
        'domainNormalized', o.domain_normalized,
        'province', p.province,
        'city', p.city,
        'serviceAreas', COALESCE(p.service_areas, '[]'::jsonb),
        'contactSphereCodes', COALESCE((
          SELECT jsonb_agg(DISTINCT cs.code ORDER BY cs.code)
          FROM public.v22_org_contact_spheres ocs
          JOIN public.v22_contact_spheres cs ON cs.id = ocs.contact_sphere_id
          WHERE ocs.org_id = o.id
        ), '[]'::jsonb),
        'powerTeamCodes', COALESCE((
          SELECT jsonb_agg(DISTINCT pt.code ORDER BY pt.code)
          FROM public.v22_org_power_teams opt
          JOIN public.v22_power_teams pt ON pt.id = opt.power_team_id
          WHERE opt.org_id = o.id
        ), '[]'::jsonb),
        'industryLabels', COALESCE((
          SELECT jsonb_agg(DISTINCT COALESCE(oi.industry_label_vi, oi.industry_code))
          FROM public.v22_org_industries oi WHERE oi.org_id = o.id
        ), '[]'::jsonb),
        'taxonomyLinkSource', 'suggested',
        'descriptionVi', COALESCE(p.description_i18n->>'vi', ''),
        'capabilityProfile', COALESCE(p.capability_profile, '{}'::jsonb),
        'catalogSeedHeadings', COALESCE(p.catalog_seed_headings, '[]'::jsonb),
        'catalogOwnerApproved', COALESCE(p.catalog_owner_approved, FALSE),
        'logoPath', p.logo_path,
        'coverPath', p.cover_path,
        'logoImageStatus', COALESCE(prov.logo_image_status, 'OWNER_PERMISSION_REQUIRED'),
        'optionalChapter', o.optional_chapter,
        'dataClassification', o.data_classification,
        'dataCheckStatus', o.data_check_status,
        'claimStatus', o.claim_status,
        'directoryStatus', o.directory_status,
        'publicVisible', COALESCE(p.public_visible, FALSE),
        'fieldVisibility', COALESCE(p.field_visibility, '{"legal_name":true,"trading_name":true,"logo":false,"cover":false,"intro":true,"website":true,"hotline":false,"email":false,"address":false,"tax_id":false,"service_areas":true,"catalog":false}'::jsonb),
        'ownerUserId', (
          SELECT m.user_id::text FROM public.v14_organization_memberships m
          WHERE m.org_id = o.id AND m.role_code = 'business_owner' AND m.status = 'active'
          ORDER BY m.created_at ASC LIMIT 1
        ),
        'isDemo', COALESCE(o.is_demo, FALSE),
        'privateContacts', jsonb_build_object(
          'businessPhoneText', pc.business_phone_text,
          'businessEmail', pc.business_email,
          'contactChannelType', pc.contact_channel_type
        ),
        'privateProvenance', jsonb_build_object(
          'sourceType', COALESCE(prov.source_type, 'OFFICIAL_COMPANY_SITE'),
          'sourceContactUrl', prov.source_contact_url,
          'sourceSupplementUrl', prov.source_supplement_url,
          'verificationNote', prov.verification_note,
          'checkedDateRaw', prov.checked_date_raw,
          'checkedDateIct', prov.checked_date_ict,
          'rawLegalNameOrDisplay', COALESCE(prov.raw_legal_name_or_display, o.legal_name),
          'importBatchId', o.import_batch_id
        ),
        'updatedAt', o.updated_at
      ) AS row_json
    FROM public.v14_organizations o
    LEFT JOIN public.v14_business_profiles p ON p.org_id = o.id
    LEFT JOIN public.v22_org_source_provenance prov ON prov.org_id = o.id
    LEFT JOIN public.v22_proposed_business_contacts pc ON pc.org_id = o.id
    ORDER BY o.updated_at DESC
    LIMIT GREATEST(1, LEAST(1000, COALESCE(p_limit, 500)))
    OFFSET GREATEST(0, COALESCE(p_offset, 0))
  ) t;
$$;

-- 6. ATOMIC TRANSACTIONAL IMPORT COMMIT RPC (FOR UPDATE lock + idempotent replay + full write graph)
CREATE OR REPLACE FUNCTION public.v22_1_commit_import_batch(
  p_batch_id UUID,
  p_actor_id UUID DEFAULT NULL,
  p_source_namespace TEXT DEFAULT 'mrdot_pilot_01',
  p_rights_attested BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_batch public.v22_import_batches%ROWTYPE;
  v_row public.v22_import_rows%ROWTYPE;
  v_norm JSONB;
  v_ns TEXT := COALESCE(NULLIF(trim(p_source_namespace), ''), 'mrdot_pilot_01');
  v_org_id UUID;
  v_existing public.v14_organizations%ROWTYPE;
  v_has_existing BOOLEAN;
  v_is_separate BOOLEAN;
  v_slug TEXT;
  v_company_name TEXT;
  v_legal_name TEXT;
  v_ext_id TEXT;
  v_tax_id TEXT;
  v_tax_norm TEXT;
  v_website TEXT;
  v_domain_norm TEXT;
  v_province TEXT;
  v_phone TEXT;
  v_email TEXT;
  v_channel TEXT;
  v_checked_date DATE;
  v_inserted INTEGER := 0;
  v_updated INTEGER := 0;
  v_skipped INTEGER := 0;
  v_review_held INTEGER := 0;
  v_created_ids UUID[] := ARRAY[]::UUID[];
  v_updated_ids UUID[] := ARRAY[]::UUID[];
  v_elem TEXT;
  v_cs_id UUID;
  v_pt_id UUID;
  v_prov_code TEXT;
  v_final_status TEXT;
BEGIN
  IF NOT COALESCE(p_rights_attested, FALSE) THEN
    RETURN jsonb_build_object(
      'ok', FALSE,
      'status', 400,
      'error', 'Phải xác nhận không nhập logo/ảnh/catalog bản quyền, danh bạ BNI hoặc PII trái phép trước khi commit.'
    );
  END IF;

  -- Row lock prevents concurrent double-commit race conditions across serverless instances
  SELECT * INTO v_batch
  FROM public.v22_import_batches
  WHERE id = p_batch_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'status', 404, 'error', 'Không tìm thấy batch preview trong database.');
  END IF;

  IF v_batch.status = 'ROLLED_BACK' THEN
    RETURN jsonb_build_object('ok', FALSE, 'status', 409, 'error', 'Batch này đã được rollback và không thể commit lại.');
  END IF;

  -- Idempotent replay protection
  IF v_batch.status IN ('COMMITTED', 'PARTIAL') THEN
    RETURN jsonb_build_object(
      'ok', TRUE,
      'status', 200,
      'duplicate', TRUE,
      'batchId', v_batch.id,
      'batchStatus', v_batch.status,
      'insertedCount', 0,
      'updatedCount', 0,
      'skippedDuplicateCount', v_batch.total_rows,
      'reviewHeldCount', v_batch.review_held_count
    );
  END IF;

  FOR v_row IN
    SELECT * FROM public.v22_import_rows
    WHERE batch_id = p_batch_id
    ORDER BY row_number ASC
    FOR UPDATE
  LOOP
    IF v_row.row_status = 'REJECTED' THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    IF v_row.row_status = 'REVIEW' AND v_row.resolved_decision IS NULL THEN
      v_review_held := v_review_held + 1;
      CONTINUE;
    END IF;

    IF v_row.resolved_decision IN ('skip', 'reject') THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    IF v_row.row_status = 'UNCHANGED' THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    v_norm := COALESCE(v_row.normalized_payload, '{}'::jsonb);
    v_company_name := NULLIF(trim(v_norm->>'company_name'), '');
    IF v_company_name IS NULL THEN
      UPDATE public.v22_import_rows SET row_status = 'REJECTED' WHERE id = v_row.id;
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    v_legal_name := COALESCE(NULLIF(trim(v_norm->>'legal_name_or_display'), ''), v_company_name);
    v_ext_id := NULLIF(trim(COALESCE(v_norm->>'bizbox_id', v_row.external_id, '')), '');
    v_tax_id := NULLIF(trim(COALESCE(v_norm->>'tax_id', '')), '');
    v_tax_norm := NULLIF(trim(COALESCE(v_norm->>'tax_id_normalized', '')), '');
    v_website := NULLIF(trim(COALESCE(v_norm->>'website', '')), '');
    v_domain_norm := NULLIF(trim(COALESCE(v_norm->>'domain_normalized', '')), '');
    v_province := NULLIF(trim(COALESCE(v_norm->>'province_city', '')), '');
    v_phone := NULLIF(trim(COALESCE(v_norm->>'business_phone', '')), '');
    v_email := NULLIF(trim(COALESCE(v_norm->>'business_email', '')), '');
    v_channel := NULLIF(trim(COALESCE(v_norm->>'contact_channel_type', '')), '');
    v_is_separate := (v_row.resolved_decision = 'create_separate');

    v_checked_date := NULL;
    IF NULLIF(trim(COALESCE(v_norm->>'checked_date_ict', '')), '') ~ '^\d{4}-\d{2}-\d{2}$' THEN
      v_checked_date := (v_norm->>'checked_date_ict')::date;
    END IF;

    -- Resolve existing org inside locked transaction (protects against cross-instance races)
    v_has_existing := FALSE;
    IF NOT v_is_separate THEN
      IF v_row.matched_org_id IS NOT NULL THEN
        SELECT * INTO v_existing FROM public.v14_organizations WHERE id = v_row.matched_org_id FOR UPDATE;
        v_has_existing := FOUND;
      END IF;
      IF NOT v_has_existing AND v_ext_id IS NOT NULL THEN
        SELECT o.* INTO v_existing
        FROM public.v22_external_source_identities esi
        JOIN public.v14_organizations o ON o.id = esi.org_id
        WHERE esi.source_namespace = v_ns AND esi.external_id = v_ext_id
        LIMIT 1 FOR UPDATE OF o;
        v_has_existing := FOUND;
      END IF;
      IF NOT v_has_existing AND v_tax_norm IS NOT NULL THEN
        SELECT * INTO v_existing
        FROM public.v14_organizations
        WHERE tax_id_normalized = v_tax_norm AND COALESCE(is_demo, FALSE) = FALSE
        LIMIT 1 FOR UPDATE;
        v_has_existing := FOUND;
      END IF;
    END IF;

    -- Never overwrite owner-approved or claimed organizations from an import!
    IF v_has_existing AND (v_existing.data_classification = 'OWNER_APPROVED_REAL' OR v_existing.claim_status = 'CLAIMED') THEN
      UPDATE public.v22_import_rows
      SET row_status = 'REVIEW', matched_org_id = v_existing.id
      WHERE id = v_row.id;
      v_review_held := v_review_held + 1;
      CONTINUE;
    END IF;

    IF v_has_existing THEN
      v_org_id := v_existing.id;
      UPDATE public.v14_organizations
      SET
        legal_name = v_legal_name,
        trading_name = v_company_name,
        tax_id = COALESCE(v_tax_id, tax_id),
        tax_id_normalized = COALESCE(v_tax_norm, tax_id_normalized),
        name_normalized = public.v22_1_fold_text(v_company_name),
        domain_normalized = COALESCE(v_domain_norm, domain_normalized),
        optional_chapter = NULLIF(trim(COALESCE(v_norm->>'chapter_reference', '')), ''),
        data_check_status = COALESCE(NULLIF(v_norm->>'record_status', ''), 'SOURCE_CHECKED'),
        updated_at = NOW()
      WHERE id = v_org_id;
      v_updated := v_updated + 1;
      v_updated_ids := array_append(v_updated_ids, v_org_id);
    ELSE
      v_org_id := gen_random_uuid();
      v_slug := trim(both '-' from regexp_replace(public.v22_1_fold_text(v_company_name), '\s+', '-', 'g'))
                || '-' || lower(COALESCE(NULLIF(regexp_replace(v_ext_id, '[^a-zA-Z0-9]+', '', 'g'), ''), substr(v_org_id::text, 1, 6)));

      -- Strict Pilot default: SOURCE_CHECKED_PRIVATE / UNCLAIMED / DRAFT_PRIVATE / is_demo = FALSE / public_visible = FALSE
      INSERT INTO public.v14_organizations (
        id, slug, legal_name, trading_name, tax_id, country_code, org_type,
        verification_status, default_currency, created_by, is_demo,
        data_classification, directory_status, claim_status, data_check_status,
        legal_name_verified, name_normalized, domain_normalized, tax_id_normalized,
        optional_chapter, import_batch_id
      ) VALUES (
        v_org_id, v_slug, v_legal_name, v_company_name, v_tax_id, 'VN', 'business',
        'unverified', 'VND', p_actor_id, FALSE,
        'SOURCE_CHECKED_PRIVATE', 'DRAFT_PRIVATE', 'UNCLAIMED',
        CASE WHEN (v_norm->>'record_status') = 'SOURCE_CHECKED' THEN 'SOURCE_CHECKED' ELSE 'UNCHECKED' END,
        FALSE, public.v22_1_fold_text(v_company_name), v_domain_norm, v_tax_norm,
        NULLIF(trim(COALESCE(v_norm->>'chapter_reference', '')), ''), p_batch_id
      );
      v_inserted := v_inserted + 1;
      v_created_ids := array_append(v_created_ids, v_org_id);
    END IF;

    -- Business profile (always private draft on new import)
    INSERT INTO public.v14_business_profiles (
      org_id, city, province, website, public_visible, hotline_text, public_email,
      contact_channel_type, service_areas, catalog_seed_headings, catalog_owner_approved
    ) VALUES (
      v_org_id, v_province, v_province, v_website, FALSE, v_phone, v_email,
      v_channel, COALESCE(v_norm->'service_areas', '[]'::jsonb),
      COALESCE(v_norm->'catalog_seed_headings', '[]'::jsonb), FALSE
    )
    ON CONFLICT (org_id) DO UPDATE SET
      city = COALESCE(EXCLUDED.city, public.v14_business_profiles.city),
      province = COALESCE(EXCLUDED.province, public.v14_business_profiles.province),
      website = COALESCE(EXCLUDED.website, public.v14_business_profiles.website),
      hotline_text = COALESCE(EXCLUDED.hotline_text, public.v14_business_profiles.hotline_text),
      public_email = COALESCE(EXCLUDED.public_email, public.v14_business_profiles.public_email),
      contact_channel_type = COALESCE(EXCLUDED.contact_channel_type, public.v14_business_profiles.contact_channel_type),
      service_areas = EXCLUDED.service_areas,
      catalog_seed_headings = EXCLUDED.catalog_seed_headings,
      updated_at = NOW();

    -- External source identity (for idempotent repeat imports)
    IF v_ext_id IS NOT NULL THEN
      INSERT INTO public.v22_external_source_identities (source_namespace, external_id, org_id)
      VALUES (v_ns, v_ext_id, v_org_id)
      ON CONFLICT (source_namespace, external_id) DO UPDATE SET org_id = EXCLUDED.org_id;
    END IF;

    -- Private provenance (Admin-only)
    INSERT INTO public.v22_org_source_provenance (
      org_id, import_batch_id, source_namespace, source_type, source_contact_url,
      source_supplement_url, raw_legal_name_or_display, verification_note,
      checked_date_raw, checked_date_ict, record_status, chapter_reference,
      logo_image_status, created_by
    ) VALUES (
      v_org_id, p_batch_id, v_ns,
      COALESCE(NULLIF(v_norm->>'source_type', ''), 'OFFICIAL_COMPANY_SITE'),
      NULLIF(v_norm->>'source_contact_url', ''),
      NULLIF(v_norm->>'source_supplement_url', ''),
      v_legal_name,
      NULLIF(v_norm->>'verification_note', ''),
      NULLIF(v_norm->>'checked_date_raw', ''),
      v_checked_date,
      CASE WHEN (v_norm->>'record_status') = 'SOURCE_CHECKED' THEN 'SOURCE_CHECKED' ELSE 'UNCHECKED' END,
      NULLIF(v_norm->>'chapter_reference', ''),
      'OWNER_PERMISSION_REQUIRED',
      p_actor_id
    )
    ON CONFLICT (org_id, source_namespace) DO UPDATE SET
      import_batch_id = EXCLUDED.import_batch_id,
      source_contact_url = EXCLUDED.source_contact_url,
      source_supplement_url = EXCLUDED.source_supplement_url,
      verification_note = EXCLUDED.verification_note,
      checked_date_raw = EXCLUDED.checked_date_raw,
      checked_date_ict = EXCLUDED.checked_date_ict,
      record_status = EXCLUDED.record_status,
      updated_at = NOW();

    -- Proposed business contacts (is_public_approved ALWAYS FALSE until owner opt-in)
    INSERT INTO public.v22_proposed_business_contacts (
      org_id, business_phone_text, business_email, contact_channel_type,
      is_public_approved, source_namespace
    ) VALUES (
      v_org_id, v_phone, v_email, v_channel, FALSE, v_ns
    )
    ON CONFLICT (org_id, source_namespace) DO UPDATE SET
      business_phone_text = EXCLUDED.business_phone_text,
      business_email = EXCLUDED.business_email,
      contact_channel_type = EXCLUDED.contact_channel_type,
      updated_at = NOW();

    -- Catalog seed headings (strictly SUGGESTED, never auto-published products)
    FOR v_elem IN SELECT jsonb_array_elements_text(COALESCE(v_norm->'catalog_seed_headings', '[]'::jsonb))
    LOOP
      IF trim(v_elem) <> '' THEN
        INSERT INTO public.v22_catalog_suggestions (org_id, heading_text, status)
        VALUES (v_org_id, trim(v_elem), 'SUGGESTED')
        ON CONFLICT (org_id, heading_text) DO NOTHING;
      END IF;
    END LOOP;

    -- Media permission default placeholder
    INSERT INTO public.v22_media_permissions (org_id, media_role, permission_status, rights_note)
    SELECT v_org_id, 'logo', 'OWNER_PERMISSION_REQUIRED', 'Pilot import placeholder — no copyrighted logo stored.'
    WHERE NOT EXISTS (
      SELECT 1 FROM public.v22_media_permissions mp WHERE mp.org_id = v_org_id AND mp.media_role = 'logo'
    );

    -- Taxonomy N:N links (Contact Spheres)
    FOR v_elem IN SELECT jsonb_array_elements_text(COALESCE(v_norm->'contact_spheres', '[]'::jsonb))
    LOOP
      SELECT id INTO v_cs_id
      FROM public.v22_contact_spheres
      WHERE code = v_elem OR slug = v_elem
         OR public.v22_1_fold_text(names_i18n->>'vi') = public.v22_1_fold_text(v_elem)
      LIMIT 1;
      IF v_cs_id IS NOT NULL THEN
        INSERT INTO public.v22_org_contact_spheres (org_id, contact_sphere_id, link_source, created_by)
        VALUES (v_org_id, v_cs_id, 'suggested', p_actor_id)
        ON CONFLICT (org_id, contact_sphere_id) DO NOTHING;
      END IF;
    END LOOP;

    -- Taxonomy N:N links (Power Teams)
    FOR v_elem IN SELECT jsonb_array_elements_text(COALESCE(v_norm->'power_teams', '[]'::jsonb))
    LOOP
      SELECT id INTO v_pt_id
      FROM public.v22_power_teams
      WHERE code = v_elem OR slug = v_elem
         OR public.v22_1_fold_text(names_i18n->>'vi') = public.v22_1_fold_text(v_elem)
      LIMIT 1;
      IF v_pt_id IS NOT NULL THEN
        INSERT INTO public.v22_org_power_teams (org_id, power_team_id, link_source, created_by)
        VALUES (v_org_id, v_pt_id, 'suggested', p_actor_id)
        ON CONFLICT (org_id, power_team_id) DO NOTHING;
      END IF;
    END LOOP;

    -- Industries
    FOR v_elem IN SELECT jsonb_array_elements_text(COALESCE(v_norm->'industries', '[]'::jsonb))
    LOOP
      IF trim(v_elem) <> '' THEN
        INSERT INTO public.v22_org_industries (org_id, industry_code, industry_label_vi, link_source)
        VALUES (v_org_id, regexp_replace(public.v22_1_fold_text(v_elem), '\s+', '-', 'g'), trim(v_elem), 'suggested')
        ON CONFLICT (org_id, industry_code) DO NOTHING;
      END IF;
    END LOOP;

    -- Service areas
    FOR v_elem IN SELECT jsonb_array_elements_text(COALESCE(v_norm->'service_areas', '[]'::jsonb))
    LOOP
      SELECT code INTO v_prov_code
      FROM public.v22_provinces
      WHERE upper(code) = upper(v_elem)
         OR public.v22_1_fold_text(name_vi) = public.v22_1_fold_text(v_elem)
         OR public.v22_1_fold_text(name_en) = public.v22_1_fold_text(v_elem)
         OR EXISTS (
           SELECT 1 FROM jsonb_array_elements_text(legacy_aliases) al
           WHERE public.v22_1_fold_text(al) = public.v22_1_fold_text(v_elem)
         )
      LIMIT 1;
      IF v_prov_code IS NOT NULL THEN
        INSERT INTO public.v22_org_service_areas (org_id, province_code, coverage_type)
        VALUES (v_org_id, v_prov_code, CASE WHEN v_prov_code = 'VN-ALL' THEN 'nationwide' ELSE 'service' END)
        ON CONFLICT (org_id, province_code, coverage_type) DO NOTHING;
      END IF;
    END LOOP;

    UPDATE public.v22_import_rows
    SET matched_org_id = v_org_id, row_status = 'IMPORTED'
    WHERE id = v_row.id;
  END LOOP;

  v_final_status := CASE WHEN v_review_held > 0 THEN 'PARTIAL' ELSE 'COMMITTED' END;

  UPDATE public.v22_import_batches
  SET
    status = v_final_status,
    rights_attested = TRUE,
    source_namespace = v_ns,
    imported_rows = v_inserted + v_updated,
    review_rows = v_review_held,
    review_held_count = v_review_held,
    skipped_duplicate_count = v_skipped,
    created_org_ids = to_jsonb(v_created_ids),
    updated_org_ids = to_jsonb(v_updated_ids),
    committed_at = NOW(),
    updated_at = NOW()
  WHERE id = p_batch_id;

  INSERT INTO public.v14_audit_logs (
    org_id, actor_user_id, actor_role, action, resource_type, resource_id, outcome, metadata_redacted
  ) VALUES (
    NULL, p_actor_id, 'platform_admin', 'IMPORT_COMMIT_ATOMIC', 'v22_import_batch', p_batch_id::text, 'allowed',
    jsonb_build_object(
      'inserted', v_inserted,
      'updated', v_updated,
      'skipped', v_skipped,
      'reviewHeld', v_review_held,
      'status', v_final_status
    )
  );

  RETURN jsonb_build_object(
    'ok', TRUE,
    'status', 200,
    'duplicate', FALSE,
    'batchId', p_batch_id,
    'batchStatus', v_final_status,
    'insertedCount', v_inserted,
    'updatedCount', v_updated,
    'skippedDuplicateCount', v_skipped,
    'reviewHeldCount', v_review_held
  );
END;
$$;

-- 7. Batch-scoped SAFE ROLLBACK RPC (never deletes CLAIMED / OWNER_APPROVED_REAL or orgs outside batch)
CREATE OR REPLACE FUNCTION public.v22_1_rollback_import_batch(
  p_batch_id UUID,
  p_actor_id UUID DEFAULT NULL,
  p_note TEXT DEFAULT 'Admin batch rollback'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_batch public.v22_import_batches%ROWTYPE;
  v_deleted_orgs INTEGER := 0;
  v_protected_orgs INTEGER := 0;
BEGIN
  SELECT * INTO v_batch FROM public.v22_import_batches WHERE id = p_batch_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'status', 404, 'error', 'Không tìm thấy batch để rollback.');
  END IF;
  IF v_batch.status = 'ROLLED_BACK' THEN
    RETURN jsonb_build_object('ok', TRUE, 'status', 200, 'duplicate', TRUE, 'deletedOrgsCount', 0, 'protectedOrgsCount', 0);
  END IF;

  -- Count any records created by this batch that are now protected (claimed or owner approved)
  SELECT COUNT(*)::integer INTO v_protected_orgs
  FROM public.v14_organizations
  WHERE import_batch_id = p_batch_id
    AND (data_classification <> 'SOURCE_CHECKED_PRIVATE' OR claim_status <> 'UNCLAIMED' OR directory_status <> 'DRAFT_PRIVATE');

  -- Delete strictly UNCLAIMED + DRAFT_PRIVATE + SOURCE_CHECKED_PRIVATE orgs created by THIS batch
  WITH deleted AS (
    DELETE FROM public.v14_organizations
    WHERE import_batch_id = p_batch_id
      AND data_classification = 'SOURCE_CHECKED_PRIVATE'
      AND claim_status = 'UNCLAIMED'
      AND directory_status = 'DRAFT_PRIVATE'
      AND COALESCE(is_demo, FALSE) = FALSE
    RETURNING id
  )
  SELECT COUNT(*)::integer INTO v_deleted_orgs FROM deleted;

  UPDATE public.v22_import_batches
  SET
    status = 'ROLLED_BACK',
    rolled_back_at = NOW(),
    rolled_back_by = p_actor_id,
    rollback_note = left(COALESCE(p_note, ''), 500),
    updated_at = NOW()
  WHERE id = p_batch_id;

  INSERT INTO public.v14_audit_logs (
    org_id, actor_user_id, actor_role, action, resource_type, resource_id, outcome, metadata_redacted
  ) VALUES (
    NULL, p_actor_id, 'platform_admin', 'IMPORT_BATCH_ROLLED_BACK', 'v22_import_batch', p_batch_id::text, 'allowed',
    jsonb_build_object('deletedOrgsCount', v_deleted_orgs, 'protectedOrgsCount', v_protected_orgs)
  );

  RETURN jsonb_build_object(
    'ok', TRUE,
    'status', 200,
    'batchId', p_batch_id,
    'batchStatus', 'ROLLED_BACK',
    'deletedOrgsCount', v_deleted_orgs,
    'protectedOrgsCount', v_protected_orgs
  );
END;
$$;

-- 8. Atomic Claim Decision RPC (grants business_owner membership on APPROVED, NEVER auto-publishes)
CREATE OR REPLACE FUNCTION public.v22_1_review_claim_request(
  p_claim_id UUID,
  p_reviewer_id UUID,
  p_decision TEXT,
  p_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_claim public.v22_business_claim_requests%ROWTYPE;
BEGIN
  IF p_decision NOT IN ('APPROVED', 'REJECTED', 'DISPUTED', 'NEEDS_INFORMATION', 'REVOKED') THEN
    RETURN jsonb_build_object('ok', FALSE, 'status', 400, 'error', 'Invalid claim decision.');
  END IF;

  SELECT * INTO v_claim FROM public.v22_business_claim_requests WHERE id = p_claim_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'status', 404, 'error', 'Claim request not found.');
  END IF;

  UPDATE public.v22_business_claim_requests
  SET
    status = p_decision,
    reviewed_by = p_reviewer_id,
    decision_note = left(COALESCE(p_note, ''), 500),
    updated_at = NOW()
  WHERE id = p_claim_id
  RETURNING * INTO v_claim;

  IF v_claim.org_id IS NOT NULL THEN
    IF p_decision = 'APPROVED' THEN
      UPDATE public.v14_organizations
      SET
        claim_status = 'CLAIMED',
        data_classification = 'OWNER_APPROVED_REAL',
        updated_at = NOW()
      WHERE id = v_claim.org_id;

      INSERT INTO public.v14_organization_memberships (org_id, user_id, role_code, status, approved_by)
      VALUES (v_claim.org_id, v_claim.requester_user_id, 'business_owner', 'active', p_reviewer_id)
      ON CONFLICT (org_id, user_id, role_code) DO UPDATE SET status = 'active', approved_by = EXCLUDED.approved_by, updated_at = NOW();
    ELSIF p_decision = 'REVOKED' THEN
      UPDATE public.v14_organizations
      SET
        claim_status = 'REVOKED',
        directory_status = 'HIDDEN',
        updated_at = NOW()
      WHERE id = v_claim.org_id;

      UPDATE public.v14_business_profiles
      SET public_visible = FALSE, updated_at = NOW()
      WHERE org_id = v_claim.org_id;

      UPDATE public.v14_organization_memberships
      SET status = 'revoked', updated_at = NOW()
      WHERE org_id = v_claim.org_id AND user_id = v_claim.requester_user_id AND role_code = 'business_owner';
    ELSIF p_decision = 'DISPUTED' THEN
      UPDATE public.v14_organizations
      SET claim_status = 'DISPUTED', updated_at = NOW()
      WHERE id = v_claim.org_id;
    END IF;
  END IF;

  INSERT INTO public.v14_audit_logs (
    org_id, actor_user_id, actor_role, action, resource_type, resource_id, outcome, metadata_redacted
  ) VALUES (
    v_claim.org_id, p_reviewer_id, 'platform_admin', 'CLAIM_REVIEWED_ATOMIC', 'v22_business_claim', p_claim_id::text, 'allowed',
    jsonb_build_object('decision', p_decision)
  );

  RETURN jsonb_build_object('ok', TRUE, 'status', 200, 'claim', to_jsonb(v_claim));
END;
$$;

-- 9. Strict least-privilege EXECUTE grants for RPCs
REVOKE ALL ON FUNCTION public.v22_1_search_public_directory(TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.v22_1_search_public_directory(TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, TEXT, INTEGER, INTEGER) TO service_role, anon, authenticated;

REVOKE ALL ON FUNCTION public.v22_1_admin_list_orgs(INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.v22_1_admin_list_orgs(INTEGER, INTEGER) TO service_role;

REVOKE ALL ON FUNCTION public.v22_1_commit_import_batch(UUID, UUID, TEXT, BOOLEAN) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.v22_1_commit_import_batch(UUID, UUID, TEXT, BOOLEAN) TO service_role;

REVOKE ALL ON FUNCTION public.v22_1_rollback_import_batch(UUID, UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.v22_1_rollback_import_batch(UUID, UUID, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.v22_1_review_claim_request(UUID, UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.v22_1_review_claim_request(UUID, UUID, TEXT, TEXT) TO service_role;
