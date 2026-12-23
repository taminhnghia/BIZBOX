/**
 * BIZBOX 360 V12.0 — Durable Server Persistence Contracts (Phases 181–185)
 *
 * Provides clean parameterized-SQL repository contracts for:
 * - Idempotency keys (`api_idempotency_keys`)
 * - Audit logs (`audit_logs`)
 * - Organization memberships (`v12_org_memberships`)
 * - Workflow state (`v12_workflow_instances`)
 * - Transaction records (`v12_transaction_records`)
 * - Account deletion requests (`v12_account_deletion_requests`)
 *
 * In PRODUCTION_MODE / CONNECTED_STAGING, unattached stores FAIL EXPLICITLY (503)
 * and NEVER silently fall back to synthetic in-memory demo data.
 */
import crypto from 'node:crypto';
import { resolveRuntimeMode, type RuntimeEnvironmentMode } from './env.js';

export type StorageDurability = 'in_memory_demo' | 'postgres_durable';

export interface ParameterizedSqlExecutor {
  query<T = Record<string, unknown>>(sql: string, params: unknown[]): Promise<{ rows: T[] }>;
}

export interface DeletionRequestRecord {
  requestId: string;
  actorId: string;
  orgId: string;
  reason: string;
  status: 'pending_review' | 'scheduled' | 'cancelled';
  requestedAt: string;
  effectiveAfterDate: string;
  simulatedOnly: boolean;
}

export interface AccountDeletionStore {
  readonly durability: StorageDurability;
  create(input: { actorId: string; orgId: string; reason: string; slaDays?: number }): Promise<DeletionRequestRecord>;
  listByActor(actorId: string, orgId: string): Promise<DeletionRequestRecord[]>;
}

export interface TransactionStore {
  readonly durability: StorageDurability;
  save(record: {
    orderId: string;
    orgId: string;
    actorId: string;
    catalogVersion: string;
    currency: string;
    totalGmvVnd: number;
    grandTotalVnd: number;
    requiresApproval: boolean;
    demoOnly: boolean;
    payload: Record<string, unknown>;
  }): Promise<void>;
  listByOrg(orgId: string): Promise<Record<string, unknown>[]>;
}

export interface DurablePersistenceBundle {
  readonly mode: RuntimeEnvironmentMode;
  readonly durability: StorageDurability;
  readonly deletionStore: AccountDeletionStore;
  readonly transactionStore: TransactionStore;
  readonly sqlBlueprint: {
    saveTransactionSql: string;
    listTransactionsSql: string;
    createDeletionRequestSql: string;
    upsertWorkflowStateSql: string;
    recordOrgMembershipSql: string;
  };
}

export const V12_PARAMETERIZED_SQL_BLUEPRINT = {
  saveTransactionSql: `
    INSERT INTO public.v12_transaction_records
      (order_id, org_id, actor_id, catalog_version, currency, total_gmv_vnd, grand_total_vnd, requires_approval, demo_only, payload)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
    ON CONFLICT (order_id) DO NOTHING
  `,
  listTransactionsSql: `
    SELECT order_id, org_id, catalog_version, currency, total_gmv_vnd, grand_total_vnd, requires_approval, demo_only, payload, created_at
    FROM public.v12_transaction_records
    WHERE org_id = $1
    ORDER BY created_at DESC
    LIMIT $2
  `,
  createDeletionRequestSql: `
    INSERT INTO public.v12_account_deletion_requests
      (request_id, actor_id, org_id, reason, status, effective_after_date, simulated_only)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING request_id, actor_id, org_id, reason, status, requested_at, effective_after_date, simulated_only
  `,
  upsertWorkflowStateSql: `
    INSERT INTO public.v12_workflow_instances
      (instance_id, org_id, workflow_type, current_state, requester_actor, checker_actor, evidence_ref, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
    ON CONFLICT (instance_id) DO UPDATE
      SET current_state = EXCLUDED.current_state,
          checker_actor = EXCLUDED.checker_actor,
          evidence_ref = EXCLUDED.evidence_ref,
          updated_at = NOW()
    WHERE public.v12_workflow_instances.org_id = EXCLUDED.org_id
  `,
  recordOrgMembershipSql: `
    INSERT INTO public.v12_org_memberships
      (membership_id, person_id, org_id, role_code, status, approved_by)
    VALUES ($1, $2, $3, $4, $5, $6)
    ON CONFLICT (person_id, org_id) DO UPDATE
      SET role_code = EXCLUDED.role_code,
          status = EXCLUDED.status,
          approved_by = EXCLUDED.approved_by,
          updated_at = NOW()
  `,
};

const demoDeletionRequests: DeletionRequestRecord[] = [];
const demoTransactions: Record<string, unknown>[] = [];

let liveExecutor: ParameterizedSqlExecutor | null = null;

export function attachLiveDbExecutor(executor: ParameterizedSqlExecutor | null) {
  liveExecutor = executor;
}

class InMemoryDemoDeletionStore implements AccountDeletionStore {
  readonly durability = 'in_memory_demo' as const;

  async create(input: { actorId: string; orgId: string; reason: string; slaDays?: number }): Promise<DeletionRequestRecord> {
    const now = new Date();
    const days = Math.max(7, Math.min(90, input.slaDays ?? 30));
    const effective = new Date(now.getTime() + days * 86_400_000).toISOString().slice(0, 10);
    const rec: DeletionRequestRecord = {
      requestId: `DEL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      actorId: input.actorId,
      orgId: input.orgId,
      reason: input.reason.slice(0, 300),
      status: 'pending_review',
      requestedAt: now.toISOString(),
      effectiveAfterDate: effective,
      simulatedOnly: true,
    };
    demoDeletionRequests.unshift(rec);
    if (demoDeletionRequests.length > 200) demoDeletionRequests.pop();
    return rec;
  }

  async listByActor(actorId: string, orgId: string): Promise<DeletionRequestRecord[]> {
    return demoDeletionRequests.filter((r) => r.actorId === actorId && r.orgId === orgId);
  }
}

class PostgresDeletionStore implements AccountDeletionStore {
  readonly durability = 'postgres_durable' as const;

  private requireDb(): ParameterizedSqlExecutor {
    if (!liveExecutor) {
      throw new Error('DATABASE_UNAVAILABLE: Live PostgreSQL executor not attached in non-demo mode.');
    }
    return liveExecutor;
  }

  async create(input: { actorId: string; orgId: string; reason: string; slaDays?: number }): Promise<DeletionRequestRecord> {
    const db = this.requireDb();
    const requestId = `DEL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const days = Math.max(7, Math.min(90, input.slaDays ?? 30));
    const effective = new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
    const { rows } = await db.query<DeletionRequestRecord>(V12_PARAMETERIZED_SQL_BLUEPRINT.createDeletionRequestSql, [
      requestId,
      input.actorId,
      input.orgId,
      input.reason.slice(0, 300),
      'pending_review',
      effective,
      false,
    ]);
    return rows[0];
  }

  async listByActor(actorId: string, orgId: string): Promise<DeletionRequestRecord[]> {
    const db = this.requireDb();
    const { rows } = await db.query<DeletionRequestRecord>(
      `SELECT request_id, actor_id, org_id, reason, status, requested_at, effective_after_date, simulated_only
       FROM public.v12_account_deletion_requests
       WHERE actor_id = $1 AND org_id = $2
       ORDER BY requested_at DESC LIMIT 50`,
      [actorId, orgId]
    );
    return rows;
  }
}

class InMemoryDemoTransactionStore implements TransactionStore {
  readonly durability = 'in_memory_demo' as const;

  async save(record: {
    orderId: string;
    orgId: string;
    actorId: string;
    catalogVersion: string;
    currency: string;
    totalGmvVnd: number;
    grandTotalVnd: number;
    requiresApproval: boolean;
    demoOnly: boolean;
    payload: Record<string, unknown>;
  }): Promise<void> {
    demoTransactions.unshift({ ...record, createdAt: new Date().toISOString() });
    if (demoTransactions.length > 500) demoTransactions.pop();
  }

  async listByOrg(orgId: string): Promise<Record<string, unknown>[]> {
    return demoTransactions.filter((t) => t.orgId === orgId).slice(0, 50);
  }
}

class PostgresTransactionStore implements TransactionStore {
  readonly durability = 'postgres_durable' as const;

  private requireDb(): ParameterizedSqlExecutor {
    if (!liveExecutor) {
      throw new Error('DATABASE_UNAVAILABLE: Live PostgreSQL executor not attached in non-demo mode.');
    }
    return liveExecutor;
  }

  async save(record: {
    orderId: string;
    orgId: string;
    actorId: string;
    catalogVersion: string;
    currency: string;
    totalGmvVnd: number;
    grandTotalVnd: number;
    requiresApproval: boolean;
    demoOnly: boolean;
    payload: Record<string, unknown>;
  }): Promise<void> {
    const db = this.requireDb();
    await db.query(V12_PARAMETERIZED_SQL_BLUEPRINT.saveTransactionSql, [
      record.orderId,
      record.orgId,
      record.actorId,
      record.catalogVersion,
      record.currency,
      record.totalGmvVnd,
      record.grandTotalVnd,
      record.requiresApproval,
      record.demoOnly,
      JSON.stringify(record.payload),
    ]);
  }

  async listByOrg(orgId: string): Promise<Record<string, unknown>[]> {
    const db = this.requireDb();
    const { rows } = await db.query(V12_PARAMETERIZED_SQL_BLUEPRINT.listTransactionsSql, [orgId, 50]);
    return rows;
  }
}

export function getDurablePersistenceBundle(overrideMode?: RuntimeEnvironmentMode): DurablePersistenceBundle {
  const mode = overrideMode ?? resolveRuntimeMode().mode;
  const useDemo = mode === 'DEMO_MODE';
  return {
    mode,
    durability: useDemo ? 'in_memory_demo' : 'postgres_durable',
    deletionStore: useDemo ? new InMemoryDemoDeletionStore() : new PostgresDeletionStore(),
    transactionStore: useDemo ? new InMemoryDemoTransactionStore() : new PostgresTransactionStore(),
    sqlBlueprint: V12_PARAMETERIZED_SQL_BLUEPRINT,
  };
}

export const V122_DOMAIN_SQL_BLUEPRINTS = {
  insertCommerceRfq: `INSERT INTO public.v122_commerce_rfqs (rfq_id, org_id, visibility, stage, payload) VALUES ($1, $2, $3, $4, $5::jsonb)`,
  insertAcquisitionItem: `INSERT INTO public.v122_acquisition_queue (record_id, domain_id, verification_status, payload) VALUES ($1, $2, $3, $4::jsonb)`,
  insertNetworkReferral: `INSERT INTO public.v122_network_referrals (referral_id, org_id, stage, consent_obtained, payload) VALUES ($1, $2, $3, $4, $5::jsonb)`,
  insertSpaceBooking: `INSERT INTO public.v122_space_bookings (booking_id, space_id, tenant_org_id, landlord_org_id, during, stage, broker_status, payload) VALUES ($1, $2, $3, $4, tstzrange($5::timestamptz, $6::timestamptz), $7, $8, $9::jsonb)`,
  insertTrustReview: `INSERT INTO public.v122_trust_reviews (review_id, target_profile_id, reviewer_org_id, transaction_ref, dimension, rating, moderation_status) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
  insertCommunityEvent: `INSERT INTO public.v122_community_events (event_id, org_id, event_type, stage, event_date, capacity, payload) VALUES ($1, $2, $3, $4, $5::date, $6, $7::jsonb)`,
  insertRevenueEntry: `INSERT INTO public.v122_simulated_revenue (entry_id, recognition_key, stream_code, gross_vnd, refunds_vnd, direct_cost_vnd, operating_cost_vnd) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
  insertFundLedgerEntry: `INSERT INTO public.v122_simulated_fund_ledgers (entry_id, ledger_id, period, amount_vnd, maker_actor_id, checker_actor_id, evidence_ref, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
};

export interface V122DomainRepositoryStatus {
  mode: RuntimeEnvironmentMode;
  liveDbAttached: boolean;
  failClosedOutsideDemo: true;
  domains: string[];
  queryOrThrow(sqlKey: keyof typeof V122_DOMAIN_SQL_BLUEPRINTS, params: unknown[]): Promise<{ rows: Record<string, unknown>[] }>;
}

export function getV122DomainRepository(overrideMode?: RuntimeEnvironmentMode): V122DomainRepositoryStatus {
  const mode = overrideMode ?? resolveRuntimeMode().mode;
  return {
    mode,
    liveDbAttached: liveExecutor !== null,
    failClosedOutsideDemo: true,
    domains: ['commerce', 'acquisition', 'network', 'office', 'trust', 'events', 'revenue', 'fund_ledgers'],
    async queryOrThrow(sqlKey, params) {
      if (mode !== 'DEMO_MODE' && !liveExecutor) {
        throw new Error('DATABASE_UNAVAILABLE: Attach PostgreSQL executor via attachLiveDbExecutor() before non-demo queries.');
      }
      if (!liveExecutor) {
        return { rows: [] };
      }
      return liveExecutor.query(V122_DOMAIN_SQL_BLUEPRINTS[sqlKey], params);
    },
  };
}

