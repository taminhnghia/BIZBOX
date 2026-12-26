# BIZBOX Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Integrity:** Every document under `/users/{userId}` and its subcollections MUST have `ownerId == userId == request.auth.uid`.
2. **No Self-Assigned Admin:** Users creating or updating `/users/{userId}` can ONLY set `role == "individual_user"`. `/admins/{adminId}` is completely read/write-locked from client SDKs (read-only lookup via `exists()` inside rules).
3. **Email Verification Required:** All standard writes and authenticated reads require `request.auth.token.email_verified == true`.
4. **PII Split Isolation:** Sensitive fields (`email`, `phone`, `organizationName`, `taxCode`) live exclusively in `/users/{userId}/private/info` and can only be read or written by the verified owner or verified admin.
5. **Immutable Audit & Ownership Fields:** `ownerId`, `createdAt`, and `role` cannot be modified on update.
6. **Temporal Integrity:** `createdAt` (on create) and `updatedAt` (on create & update) MUST equal `request.time`.
7. **Terminal State Locking:** Once a `/users/{userId}/tasks/{taskId}` document reaches `status == "completed"`, non-admin users cannot update it.
8. **Strict Key & Size Enforcement:** Every create uses `hasAll` + `hasOnly`, every update uses action-branched `affectedKeys().hasOnly(...)`, every string enforces `.size()` limits matching `firebase-blueprint.json`, and every path ID validates `isValidId()`.
9. **Master Gate Parent Sync:** Subcollection access checks the parent `/users/{userId}` document via `exists()`.
10. **Secure List Queries:** Every `allow list` verifies `resource.data.ownerId == request.auth.uid` (no blanket `isSignedIn()` list rules).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **DD-01 (Identity Spoofing on Create):** User `alice` tries to create `/users/alice` with `ownerId: "bob"`.
2. **DD-02 (Self-Assigned Admin Role):** User `alice` tries to create `/users/alice` with `role: "platform_admin"`.
3. **DD-03 (Shadow / Ghost Field on Create):** User `alice` adds unexpected field `isVerified: true` on `/users/alice`.
4. **DD-04 (Unverified Email Write):** User with `email_verified: false` attempts to write `/users/alice/tasks/t1`.
5. **DD-05 (Admin Email Spoof):** Attacker sets unverified email matching bootstrap admin (`email_verified: false`) to read another user's `/users/victim/private/info`.
6. **DD-06 (Cross-Tenant PII Read):** Authenticated user `alice` tries to `get` `/users/bob/private/info`.
7. **DD-07 (Blanket List Scraping):** Authenticated user `alice` queries `/users/bob/bookmarks` without owning `bob`.
8. **DD-08 (ID Poisoning):** User tries to create `/users/alice/bookmarks/<150-char-invalid-id!@#>` with invalid characters/oversized ID.
9. **DD-09 (Value Poisoning on Update):** User updates `displayName` with a 1,000-character string or non-string boolean.
10. **DD-10 (Timestamp Forgery):** User sends backdated client timestamp for `createdAt` or `updatedAt` instead of `request.time`.
11. **DD-11 (Terminal State Re-open):** Non-admin user tries to update a task whose existing `status` is `"completed"` back to `"todo"`.
12. **DD-12 (Direct Admin Allowlist Write):** Non-admin user tries to create `/admins/{uid}` to escalate privileges.
