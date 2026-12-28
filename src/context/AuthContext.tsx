import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  getEffectiveRuntimeMode,
  isDemoMode,
  type ClientRuntimeMode,
} from '../lib/runtimeMode';
import { dbAdapter } from '../lib/db/adapter';
import {
  decodeClientJwtAal,
  fetchServerAuthConfig,
  getLocalClientSupabaseConfig,
  getStoredSupabaseSession,
  saveStoredSupabaseSession,
  supabaseEnsureUserProfile,
  supabaseFetchActiveMembershipsResult,
  supabaseFetchServerIdentity,
  supabaseGetCurrentUser,
  supabaseMfaChallengeAndVerify,
  supabaseMfaEnrollTotp,
  supabaseMfaListFactors,
  supabaseMfaUnenroll,
  supabasePasswordReset,
  supabasePasswordSignIn,
  supabasePasswordSignUp,
  supabaseRefreshSession,
  supabaseResendVerificationEmail,
  supabaseRestUpdate,
  supabaseSignOut,
  supabaseSignOutGlobal,
  supabaseUpdatePassword,
  type ClientAuthConfig,
  type ServerIdentityErrorInfo,
  type ServerVerifiedIdentity,
  type StoredSupabaseSession,
  type SupabaseAuthUser,
  type SupabaseMfaFactor,
  type V14ActiveMembership,
  type V14UserProfile,
} from '../lib/supabaseClient';

export type WorkspaceKey =
  | 'account'
  | 'orders'
  | 'bookings'
  | 'messages'
  | 'buyer'
  | 'seller'
  | 'company_studio'
  | 'command_center'
  | 'inbox'
  | 'crm'
  | 'ads'
  | 'affiliate'
  | 'admin'
  | 'admin_data'
  | 'governance'
  | 'readiness'
  | 'integrations'
  | 'revenue_fund';

const LOGOUT_SYNC_KEY = 'bizbox_v20_auth_logout_ts';
const ACTIVE_ORG_SESSION_KEY = 'bizbox_active_org_id_v20';

const PLATFORM_ADMIN_ROLES = new Set(['platform_admin', 'super_admin']);
const FINANCE_ADMIN_ROLES = new Set(['finance_admin', 'platform_admin', 'super_admin']);
const DATA_ADMIN_ROLES = new Set(['data_steward', 'moderator', 'platform_admin', 'super_admin']);
const ORG_ADMIN_ROLES = new Set(['business_owner', 'org_admin', 'platform_admin', 'super_admin']);
const SELLER_ROLES = new Set([
  'supplier',
  'manufacturer',
  'distributor',
  'service_provider',
  'property_owner',
  'broker',
  'business_owner',
  'org_admin',
  'platform_admin',
  'super_admin',
]);
const BUYER_ROLES = new Set([
  'business_buyer',
  'procurement_employee',
  'business_owner',
  'org_admin',
  'platform_admin',
  'super_admin',
]);

export interface AuthContextValue {
  loading: boolean;
  mode: ClientRuntimeMode;
  authConfig: ClientAuthConfig | null;
  supabaseConfigured: boolean;
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  session: StoredSupabaseSession | null;
  user: SupabaseAuthUser | null;
  profile: V14UserProfile | null;
  memberships: V14ActiveMembership[];
  activeOrgId: string | null;
  activeMembership: V14ActiveMembership | null;
  /** Strictly server-verified role code from /api/v1/auth/me, active membership, or app_metadata. */
  effectiveRoleCode: string;
  displayName: string;
  isPlatformAdmin: boolean;
  isOrgAdmin: boolean;
  authProvider: string;
  aal: 'aal1' | 'aal2';
  mfaFactors: SupabaseMfaFactor[];
  mfaEnrolled: boolean;
  mfaVerifiedAal2: boolean;
  requiresMfaForAdmin: boolean;
  mfaState: 'verified_aal2' | 'admin_mfa_required_aal1' | 'not_required';
  activeRolePermissions: string[];
  serverIdentity: ServerVerifiedIdentity | null;
  authVerificationError: ServerIdentityErrorInfo | null;
  setActiveOrgId: (orgId: string | null) => void;
  canAccessWorkspace: (workspace: WorkspaceKey) => boolean;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; message?: string; errorCode?: string }>;
  signUp: (input: {
    email: string;
    password: string;
    fullName: string;
    locale: string;
    accountType?: 'individual' | 'business';
    organizationName?: string;
    taxCode?: string;
  }) => Promise<{ ok: boolean; message?: string; errorCode?: string; needsEmailVerification?: boolean }>;
  signOut: () => Promise<void>;
  signOutEverywhere: () => Promise<void>;
  enrollTotpMfa: (friendlyName?: string) => Promise<{
    ok: boolean;
    factorId?: string;
    qrCode?: string;
    secret?: string;
    uri?: string;
    message?: string;
  }>;
  verifyTotpMfa: (factorId: string, code: string) => Promise<{ ok: boolean; aal?: 'aal1' | 'aal2'; message?: string }>;
  unenrollMfa: (factorId: string) => Promise<{ ok: boolean; message?: string }>;
  refreshMfaFactors: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ ok: boolean; message?: string }>;
  updatePassword: (newPassword: string) => Promise<{ ok: boolean; message?: string }>;
  resendVerification: (email?: string) => Promise<{ ok: boolean; message?: string }>;
  updateProfile: (patch: { full_name?: string; phone?: string; preferred_locale?: string; country_code?: string; time_zone?: string }) => Promise<{ ok: boolean; message?: string }>;
  completeOAuthCallback: (accessToken: string, refreshToken?: string, expiresIn?: number) => Promise<{ ok: boolean; email?: string; error?: string }>;
  refreshAuthState: () => Promise<void>;
  getAccessToken: () => string | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extractAppMetadataRole(user: SupabaseAuthUser | null): string | null {
  if (!user) return null;
  const bizboxRole = user.appMetadata?.bizbox_role;
  if (typeof bizboxRole === 'string' && bizboxRole.trim()) return bizboxRole.trim();
  const appRole = user.appMetadata?.role;
  if (typeof appRole === 'string' && appRole.trim() && appRole !== 'authenticated' && appRole !== 'anon') {
    return appRole.trim();
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authConfig, setAuthConfig] = useState<ClientAuthConfig | null>(null);
  const [mode, setMode] = useState<ClientRuntimeMode>(() => getEffectiveRuntimeMode());
  const [session, setSession] = useState<StoredSupabaseSession | null>(null);
  const [user, setUser] = useState<SupabaseAuthUser | null>(null);
  const [profile, setProfile] = useState<V14UserProfile | null>(null);
  const [memberships, setMemberships] = useState<V14ActiveMembership[]>([]);
  const [activeOrgId, setActiveOrgIdState] = useState<string | null>(null);
  const [serverIdentity, setServerIdentity] = useState<ServerVerifiedIdentity | null>(null);
  const [mfaFactors, setMfaFactors] = useState<SupabaseMfaFactor[]>([]);
  const [authVerificationError, setAuthVerificationError] = useState<ServerIdentityErrorInfo | null>(null);

  const localCfg = getLocalClientSupabaseConfig();

  const clearLocalAuthState = useCallback(() => {
    saveStoredSupabaseSession(null);
    setSession(null);
    setUser(null);
    setProfile(null);
    setMemberships([]);
    setActiveOrgIdState(null);
    setServerIdentity(null);
    setMfaFactors([]);
    setAuthVerificationError(null);
    if (!isDemoMode()) {
      dbAdapter.clearBusinessLocalCache();
    }
    try {
      window.sessionStorage.removeItem(ACTIVE_ORG_SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const hydrateAuthenticatedUser = useCallback(
    async (activeSession: StoredSupabaseSession, knownUser?: SupabaseAuthUser) => {
      let verifiedUser = knownUser;
      if (!verifiedUser) {
        const res = await supabaseGetCurrentUser(activeSession.accessToken);
        if (!res.ok || !res.user) {
          if (activeSession.refreshToken) {
            const refreshed = await supabaseRefreshSession(activeSession.refreshToken);
            if (refreshed.ok && refreshed.session && refreshed.user) {
              saveStoredSupabaseSession(refreshed.session);
              setSession(refreshed.session);
              verifiedUser = refreshed.user;
              activeSession = refreshed.session;
            } else {
              clearLocalAuthState();
              return false;
            }
          } else {
            clearLocalAuthState();
            return false;
          }
        } else {
          verifiedUser = res.user;
        }
      }

      const normalizedSession: StoredSupabaseSession = {
        ...activeSession,
        userId: verifiedUser.id,
        email: verifiedUser.email ?? activeSession.email,
        emailConfirmedAt: verifiedUser.emailConfirmedAt,
      };
      saveStoredSupabaseSession(normalizedSession);
      setSession(normalizedSession);
      setUser(verifiedUser);

      // Hydrate authoritative server identity (/api/v1/auth/me) alongside RLS profile/memberships/MFA
      const [meRes, profileRes, activeMemsRes, factorsRes] = await Promise.all([
        supabaseFetchServerIdentity(normalizedSession.accessToken),
        supabaseEnsureUserProfile(verifiedUser, normalizedSession.accessToken),
        supabaseFetchActiveMembershipsResult(verifiedUser.id, normalizedSession.accessToken),
        supabaseMfaListFactors(normalizedSession.accessToken),
      ]);

      const verifiedIdentity = meRes.ok ? meRes.identity ?? null : null;
      setServerIdentity(verifiedIdentity);

      // Fail-closed: NEVER silently swallow server/RBAC/schema errors into individual_user!
      let nextError: ServerIdentityErrorInfo | null = null;
      if (!meRes.ok) {
        if (activeMemsRes.ok) {
          // Record server error only if server returned non-404 hard failure while browser RLS succeeded,
          // so admin knows server env/key needs attention without hiding verified RLS memberships.
          nextError = {
            status: meRes.status || 503,
            code: meRes.code || 'SERVER_IDENTITY_UNAVAILABLE',
            message: meRes.error || 'Server identity verification failed.',
            failingStep: meRes.failingStep,
          };
        } else {
          nextError = {
            status: meRes.status || activeMemsRes.status || 503,
            code: meRes.code || 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED',
            message: meRes.error || activeMemsRes.error || 'Unable to verify memberships and roles.',
            failingStep: meRes.failingStep || activeMemsRes.failingStep,
          };
        }
      }
      setAuthVerificationError(nextError);

      // Prefer authoritative server identity whenever it succeeded
      const effectiveProfile = verifiedIdentity?.profile ?? (profileRes.ok ? profileRes.data : null);
      const effectiveMems = verifiedIdentity
        ? verifiedIdentity.memberships
        : activeMemsRes.ok
        ? activeMemsRes.data
        : [];
      const effectiveFactors =
        verifiedIdentity && Array.isArray(verifiedIdentity.mfaFactors) && verifiedIdentity.mfaFactors.length > 0
          ? verifiedIdentity.mfaFactors
          : factorsRes.ok
          ? factorsRes.factors
          : [];

      setProfile(effectiveProfile);
      setMemberships(effectiveMems);
      setMfaFactors(effectiveFactors);

      let storedOrg: string | null = null;
      try {
        storedOrg = window.sessionStorage.getItem(ACTIVE_ORG_SESSION_KEY);
      } catch {
        storedOrg = null;
      }
      if (storedOrg && effectiveMems.some((m) => m.org_id === storedOrg)) {
        setActiveOrgIdState(storedOrg);
      } else if (effectiveMems.length > 0) {
        // Prioritize bizbox-platform organization when user holds active platform membership
        const platformOrg = effectiveMems.find((m) => m.organization?.slug === 'bizbox-platform');
        const firstOrg = platformOrg?.org_id || effectiveMems[0].org_id;
        setActiveOrgIdState(firstOrg);
        try {
          window.sessionStorage.setItem(ACTIVE_ORG_SESSION_KEY, firstOrg);
        } catch {
          // ignore
        }
      } else {
        setActiveOrgIdState(null);
      }
      return true;
    },
    [clearLocalAuthState]
  );

  // Initial boot: fetch server auth config (locks runtime mode fail-closed) + restore real session if valid
  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      const cfg = await fetchServerAuthConfig();
      if (cancelled) return;
      setAuthConfig(cfg);
      setMode(cfg.mode);

      const stored = getStoredSupabaseSession();
      if (stored?.accessToken) {
        const isExpired = stored.expiresAt && stored.expiresAt <= Date.now() + 15_000;
        if (isExpired && stored.refreshToken) {
          const refreshed = await supabaseRefreshSession(stored.refreshToken);
          if (!cancelled && refreshed.ok && refreshed.session) {
            await hydrateAuthenticatedUser(refreshed.session, refreshed.user);
          } else if (!cancelled) {
            clearLocalAuthState();
          }
        } else if (!isExpired) {
          await hydrateAuthenticatedUser(stored);
        } else {
          clearLocalAuthState();
        }
      }
      if (!cancelled) setLoading(false);
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, [clearLocalAuthState, hydrateAuthenticatedUser]);

  // Cross-tab logout sync
  useEffect(() => {
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === LOGOUT_SYNC_KEY) {
        clearLocalAuthState();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [clearLocalAuthState]);

  const setActiveOrgId = useCallback(
    (orgId: string | null) => {
      if (!orgId) {
        setActiveOrgIdState(null);
        try {
          window.sessionStorage.removeItem(ACTIVE_ORG_SESSION_KEY);
        } catch {
          // ignore
        }
        return;
      }
      // Strictly only permit switching to an org where the user holds an ACTIVE membership!
      const valid = memberships.some((m) => m.org_id === orgId && m.status === 'active');
      if (!valid) return;
      setActiveOrgIdState(orgId);
      try {
        window.sessionStorage.setItem(ACTIVE_ORG_SESSION_KEY, orgId);
      } catch {
        // ignore
      }
    },
    [memberships]
  );

  const activeMembership = useMemo(
    () => memberships.find((m) => m.org_id === activeOrgId && m.status === 'active') ?? null,
    [memberships, activeOrgId]
  );

  const appMetadataRole = useMemo(() => extractAppMetadataRole(user), [user]);

  const jwtMeta = useMemo(() => decodeClientJwtAal(session?.accessToken), [session?.accessToken]);

  const aal: 'aal1' | 'aal2' = serverIdentity?.aal ?? jwtMeta.aal;
  const authProvider = serverIdentity?.authProvider || jwtMeta.provider || 'email';
  const mfaEnrolled = useMemo(
    () =>
      Boolean(
        serverIdentity?.mfaEnrolled ||
          mfaFactors.some((f) => f.status === 'verified')
      ),
    [serverIdentity?.mfaEnrolled, mfaFactors]
  );
  const mfaVerifiedAal2 = aal === 'aal2';

  const isPlatformAdmin = useMemo(
    () =>
      Boolean(
        user &&
          (serverIdentity?.isPlatformAdmin ||
            (appMetadataRole && PLATFORM_ADMIN_ROLES.has(appMetadataRole)) ||
            memberships.some((m) => m.status === 'active' && PLATFORM_ADMIN_ROLES.has(m.role_code)))
      ),
    [user, serverIdentity?.isPlatformAdmin, appMetadataRole, memberships]
  );

  const effectiveRoleCode = useMemo(() => {
    if (!user) return 'public_visitor';
    if (serverIdentity?.isPlatformAdmin && serverIdentity.effectiveRoleCode) {
      return serverIdentity.effectiveRoleCode;
    }
    const platformMem = memberships.find(
      (m) => m.status === 'active' && PLATFORM_ADMIN_ROLES.has(m.role_code)
    );
    if (platformMem) return platformMem.role_code;
    if (appMetadataRole && PLATFORM_ADMIN_ROLES.has(appMetadataRole)) return appMetadataRole;
    if (activeMembership?.role_code) return activeMembership.role_code;
    if (serverIdentity?.effectiveRoleCode && serverIdentity.effectiveRoleCode !== 'individual_user') {
      return serverIdentity.effectiveRoleCode;
    }
    if (appMetadataRole) return appMetadataRole;
    // Fail closed: do NOT display/downgrade to individual_user if authorization verification failed!
    if (authVerificationError && !serverIdentity) return 'unverified';
    return 'individual_user';
  }, [user, serverIdentity, memberships, appMetadataRole, activeMembership, authVerificationError]);

  const requiresMfaForAdmin = Boolean(
    serverIdentity?.mfaRequired ||
      ((isPlatformAdmin || memberships.some((m) => m.status === 'active' && m.requires_mfa)) && mode !== 'DEMO_MODE')
  );

  const mfaState: 'verified_aal2' | 'admin_mfa_required_aal1' | 'not_required' = !requiresMfaForAdmin
    ? 'not_required'
    : aal === 'aal2'
    ? 'verified_aal2'
    : 'admin_mfa_required_aal1';

  const activeRolePermissions = useMemo(() => {
    const set = new Set<string>();
    if (Array.isArray(serverIdentity?.permissions)) {
      serverIdentity.permissions.forEach((p) => set.add(p));
    }
    if (Array.isArray(activeMembership?.permissions)) {
      activeMembership.permissions.forEach((p) => set.add(p));
    }
    return [...set];
  }, [serverIdentity?.permissions, activeMembership?.permissions]);

  const isOrgAdmin = useMemo(
    () => Boolean(user && (isPlatformAdmin || (activeMembership && ORG_ADMIN_ROLES.has(activeMembership.role_code)))),
    [user, isPlatformAdmin, activeMembership]
  );

  const canAccessWorkspace = useCallback(
    (workspace: WorkspaceKey): boolean => {
      if (!user) return false;
      if (isPlatformAdmin) return true;
      const role = activeMembership?.role_code ?? effectiveRoleCode;
      switch (workspace) {
        case 'account':
        case 'orders':
        case 'bookings':
        case 'messages':
        case 'inbox':
          return true;
        case 'buyer':
        case 'command_center':
        case 'crm':
        case 'affiliate':
          return memberships.length > 0 && (BUYER_ROLES.has(role) || SELLER_ROLES.has(role));
        case 'seller':
        case 'company_studio':
        case 'ads':
          return memberships.length > 0 && SELLER_ROLES.has(role);
        case 'integrations':
          return ORG_ADMIN_ROLES.has(role);
        case 'revenue_fund':
          return FINANCE_ADMIN_ROLES.has(role);
        case 'admin_data':
          return DATA_ADMIN_ROLES.has(role);
        case 'admin':
        case 'governance':
        case 'readiness':
          return false;
        default:
          return false;
      }
    },
    [user, isPlatformAdmin, activeMembership, effectiveRoleCode, memberships.length]
  );

  const displayName = useMemo(() => {
    if (!user) return '';
    if (profile?.full_name?.trim()) return profile.full_name.trim();
    const metaName = typeof user.userMetadata?.full_name === 'string' ? user.userMetadata.full_name.trim() : '';
    if (metaName) return metaName;
    return user.email || '';
  }, [user, profile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const res = await supabasePasswordSignIn({ email, password });
      if (!res.ok || !res.session) {
        return { ok: false, errorCode: res.errorCode, message: res.message };
      }
      await hydrateAuthenticatedUser(res.session, res.user);
      return { ok: true };
    },
    [hydrateAuthenticatedUser]
  );

  const signUp = useCallback(
    async (input: {
      email: string;
      password: string;
      fullName: string;
      locale: string;
      accountType?: 'individual' | 'business';
      organizationName?: string;
      taxCode?: string;
    }) => {
      const res = await supabasePasswordSignUp({
        ...input,
        redirectTo: `${window.location.origin}/auth/callback`,
      });
      if (!res.ok) {
        return { ok: false, errorCode: res.errorCode, message: res.message };
      }
      if (res.session) {
        await hydrateAuthenticatedUser(res.session);
      }
      return { ok: true, needsEmailVerification: res.needsEmailVerification };
    },
    [hydrateAuthenticatedUser]
  );

  const signOut = useCallback(async () => {
    const token = session?.accessToken;
    clearLocalAuthState();
    try {
      window.localStorage.setItem(LOGOUT_SYNC_KEY, String(Date.now()));
    } catch {
      // ignore
    }
    await supabaseSignOut(token, 'local');
  }, [session?.accessToken, clearLocalAuthState]);

  const signOutEverywhere = useCallback(async () => {
    const token = session?.accessToken;
    clearLocalAuthState();
    try {
      window.localStorage.setItem(LOGOUT_SYNC_KEY, String(Date.now()));
    } catch {
      // ignore
    }
    await supabaseSignOutGlobal(token);
  }, [session?.accessToken, clearLocalAuthState]);

  const refreshMfaFactors = useCallback(async () => {
    if (!session?.accessToken) {
      setMfaFactors([]);
      return;
    }
    const res = await supabaseMfaListFactors(session.accessToken);
    if (res.ok) setMfaFactors(res.factors);
  }, [session?.accessToken]);

  const enrollTotpMfa = useCallback(
    async (friendlyName?: string) => {
      if (!session?.accessToken) return { ok: false, message: 'Authentication required.' };
      const res = await supabaseMfaEnrollTotp(session.accessToken, friendlyName);
      if (res.ok) {
        void refreshMfaFactors();
      }
      return res;
    },
    [session?.accessToken, refreshMfaFactors]
  );

  const verifyTotpMfa = useCallback(
    async (factorId: string, code: string) => {
      if (!session?.accessToken) return { ok: false, message: 'Authentication required.' };
      const res = await supabaseMfaChallengeAndVerify(session.accessToken, factorId, code);
      if (!res.ok || !res.session) {
        return { ok: false, message: res.message || 'MFA verification failed.' };
      }
      // Persist upgraded AAL2 session and re-hydrate /api/v1/auth/me immediately
      await hydrateAuthenticatedUser(res.session, res.user);
      return { ok: true, aal: res.aal };
    },
    [session?.accessToken, hydrateAuthenticatedUser]
  );

  const unenrollMfa = useCallback(
    async (factorId: string) => {
      if (!session?.accessToken) return { ok: false, message: 'Authentication required.' };
      const res = await supabaseMfaUnenroll(session.accessToken, factorId);
      if (res.ok) {
        await refreshMfaFactors();
        const me = await supabaseFetchServerIdentity(session.accessToken);
        if (me.ok && me.identity) setServerIdentity(me.identity);
      }
      return res;
    },
    [session?.accessToken, refreshMfaFactors]
  );

  const resetPassword = useCallback(async (email: string) => {
    return supabasePasswordReset(email, `${window.location.origin}/auth/callback`);
  }, []);

  const updatePassword = useCallback(
    async (newPassword: string) => {
      if (!session?.accessToken) return { ok: false, message: 'Authentication required.' };
      return supabaseUpdatePassword(newPassword, session.accessToken);
    },
    [session?.accessToken]
  );

  const resendVerification = useCallback(
    async (email?: string) => {
      const targetEmail = (email || user?.email || '').trim();
      if (!targetEmail) return { ok: false, message: 'Email address is required.' };
      return supabaseResendVerificationEmail(targetEmail, `${window.location.origin}/auth/callback`);
    },
    [user?.email]
  );

  const updateProfile = useCallback(
    async (patch: {
      full_name?: string;
      phone?: string;
      preferred_locale?: string;
      country_code?: string;
      time_zone?: string;
    }) => {
      if (!user || !session?.accessToken) return { ok: false, message: 'Authentication required.' };
      const res = await supabaseRestUpdate<V14UserProfile>(
        'v14_user_profiles',
        `id=eq.${encodeURIComponent(user.id)}`,
        patch,
        session.accessToken
      );
      if (!res.ok) return { ok: false, message: res.error || 'Failed to update profile.' };
      if (res.data) setProfile(res.data);
      return { ok: true };
    },
    [user, session?.accessToken]
  );

  const completeOAuthCallback = useCallback(
    async (accessToken: string, refreshToken?: string, expiresIn = 3600) => {
      const next: StoredSupabaseSession = {
        accessToken,
        refreshToken,
        expiresAt: Date.now() + expiresIn * 1000,
      };
      const verified = await supabaseGetCurrentUser(accessToken);
      if (!verified.ok || !verified.user) {
        return { ok: false, error: 'INVALID_CALLBACK_TOKEN' };
      }
      await hydrateAuthenticatedUser(next, verified.user);
      return { ok: true, email: verified.user.email ?? undefined };
    },
    [hydrateAuthenticatedUser]
  );

  const refreshAuthState = useCallback(async () => {
    const stored = getStoredSupabaseSession();
    if (!stored?.accessToken) {
      clearLocalAuthState();
      return;
    }
    await hydrateAuthenticatedUser(stored);
  }, [clearLocalAuthState, hydrateAuthenticatedUser]);

  const getAccessToken = useCallback(() => session?.accessToken ?? null, [session?.accessToken]);

  const value: AuthContextValue = {
    loading,
    mode,
    authConfig,
    supabaseConfigured: Boolean(authConfig?.supabaseConfigured || localCfg.configured),
    isAuthenticated: Boolean(user && session?.accessToken),
    isEmailVerified: Boolean(user?.emailConfirmedAt),
    session,
    user,
    profile,
    memberships,
    activeOrgId,
    activeMembership,
    effectiveRoleCode,
    displayName,
    isPlatformAdmin,
    isOrgAdmin,
    authProvider,
    aal,
    mfaFactors,
    mfaEnrolled,
    mfaVerifiedAal2,
    requiresMfaForAdmin,
    mfaState,
    activeRolePermissions,
    serverIdentity,
    authVerificationError,
    setActiveOrgId,
    canAccessWorkspace,
    signIn,
    signUp,
    signOut,
    signOutEverywhere,
    enrollTotpMfa,
    verifyTotpMfa,
    unenrollMfa,
    refreshMfaFactors,
    resetPassword,
    updatePassword,
    resendVerification,
    updateProfile,
    completeOAuthCallback,
    refreshAuthState,
    getAccessToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
