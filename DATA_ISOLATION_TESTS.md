# BIZBOX V3.0 — Data Isolation Tests

## Client-Side Demo Isolation (Active in DEMO_MODE)
Switching organizations via the header switcher isolates:
- **Carts** (`cartsByOrg[orgId]`)
- **Orders** (`orders.filter(o => o.orgId === activeOrg.id)`)
- **Procurement Requests (PRs)** (`allProcurementRequests.filter(p => p.orgId === activeOrg.id)`)
- **Saved Purchase Lists** (`allSavedPurchaseLists.filter(l => l.orgId === activeOrg.id)`)
- **Project Rooms** (`allProjectRooms.filter(r => r.orgId === activeOrg.id)`)
- **Affiliate Records** (`allAffiliateRecords.filter(a => a.orgId === activeOrg.id)`)

**Important Boundary:** In `DEMO_MODE`, isolation is enforced in browser state for demonstration purposes only. Commercial production requires server-enforced JWT authentication and PostgreSQL Row-Level Security (RLS) policies defined in `/supabase/migrations/20261222_bizbox_v2_schema.sql`.

## Manual Verification Procedure
1. Add an item to cart under **Acme VN** and verify a pending PR appears in `/buyer`.
2. Switch organization to **SaigonTech** in the header switcher.
3. Confirm the cart resets to empty for SaigonTech and only SaigonTech PRs appear in `/buyer`.
4. Switch back to **Acme VN** and verify the Acme cart and PRs are intact.
