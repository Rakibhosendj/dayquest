# Individual Accounts, Families and Clans

## Product decisions

- Each person signs in with their own Supabase Auth account.
- One person can be an active member of multiple Families.
- A Family can connect to multiple Clans.
- Family and Clan discovery supports name search and unique join codes.
- Joining is request-and-approval based.
- Family roles: Owner, Admin, Member, with per-member permission overrides.
- Clan records are separate from Family records. A Family record is not exposed to a Clan unless a user explicitly publishes a separate shared record.
- Family chat, Clan chat and direct messages are separate channels.
- English and Bangla are the initial UI languages.
- The existing responsive PWA and DayQuest branding remain the product direction.

## Database foundation applied

Supabase project: `nawdixjssgtephchndix`

Applied migrations:

- `20261214154005_individual_accounts_families_clans_foundation`
- `20261214154122_family_clan_discovery_and_approval_rpcs`
- `20261214154922_individual_profiles_and_public_api_rpcs`
- `20261214154939_family_clan_api_and_profile_bootstrap`

New relational tables include:

- `dayquest_profiles`
- `dayquest_families`, `dayquest_family_members`
- `dayquest_clans`, `dayquest_clan_families`
- `dayquest_family_join_requests`, `dayquest_clan_join_requests`
- Family/Clan shared expenses and budgets
- Family, Clan and direct messages

RLS is enabled on every new public table. Membership and manager checks are implemented in the non-exposed `private` schema. Public RPC wrappers are authenticated-only. New Auth users receive a profile row automatically.

## Existing-data protection

The legacy `dayquest_family_data` table and its 13 existing JSON documents were not modified or deleted. Each existing account was backfilled with:

- One profile row
- One Family row linked by `legacy_owner_user_id`
- One active Owner membership

Verification after migration: 13 legacy documents, 13 migrated Families, 13 Owner memberships, 13 profiles. No existing Clan records were created.

## Rollout status

**Database foundation: applied and verified.**

**Frontend phase 1 committed:** personal-account wording in the registration flow; a responsive Family & Clan workspace; list and select Family memberships; create a Family; search for Families and send join requests; create a Clan for the selected Family; search for Clans and request a connection; show existing Clan connections. The first Family name is prefilled from the registration profile. Existing Family Account data and the legacy cloud-sync flow remain untouched.

**Still not completed:** per-Family finance-data isolation and switching, safe conversion of legacy accounts to individual ownership, approval inboxes for Family/Clan join requests, custom permission editor, email invitations, chat and realtime subscriptions, explicit publish-to-Clan controls, and migration of legacy JSON transactions into relational shared-record tables. The Family selector currently selects the Family used for Clan management; it does not yet switch the finance dataset. Do not present the multi-Family finance migration as complete.

The current app still uses its legacy Family Account sign-up and single-document sync flow. Keep that flow in place until the frontend and data-routing migration is implemented and tested. Do not delete or rewrite legacy documents as part of the next phase.
