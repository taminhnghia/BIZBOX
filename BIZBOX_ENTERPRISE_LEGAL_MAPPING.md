# BIZBOX Enterprise Legal Mapping (Zero Fabrication)

All unverified legal fields are intentionally left **`null` / `PENDING_OWNER_INPUT`**. Do not populate tax codes, addresses, or ownership claims without official business registration certificates (Giấy chứng nhận đăng ký doanh nghiệp).

| Enterprise | Legal Entity Name | Tax ID (MST) | Legal Address | Legal Representative / Owner | Production DB `org_id` | Mapping Status |
| --- | --- | --- | --- | --- | --- | --- |
| **AG** | `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` *(pending certificate check)* | `PENDING_OWNER_INPUT` | `PENDING_OWNER_INPUT` | `PENDING_OWNER_INPUT` | `PENDING_OWNER_INPUT` | `PENDING_VERIFICATION` |
| **ROAR Coffee** | `PENDING_OWNER_INPUT` *(confirm standalone entity vs. brand owned by AG)* | `PENDING_OWNER_INPUT` | `PENDING_OWNER_INPUT` | `PENDING_OWNER_INPUT` | `PENDING_OWNER_INPUT` | `PENDING_OWNER_INPUT` |

## Required Separation Rule
- **Legal Operator (`legal_operator`)**: Must be tied to a verified Vietnamese business registration certificate.
- **Commercial Brand (`commercial_brand`)**: May operate under a verified legal operator only after explicit owner mapping is documented and signed off in the Admin Verification queue.
- **Test Fixture UUIDs (`00000000-0000-4000-8000-0000000000a6`, `...00b0`)**: Strictly confined to `DEMO_MODE` and automated tests; **never** used as real Production `org_id`s.
