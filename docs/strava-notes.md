# Strava / Suunto integration — deferred

The intended data flow is Suunto Run → Suunto App → Strava → this application. Before building that integration, Strava's API Agreement needs to be checked specifically for:

- Whether activity data may be processed by a third-party AI model (this app sends training context to OpenAI).
- Storage permissions for synced activity data beyond caching for display.
- Rate limits and required re-authentication/subscription terms.
- Historical backfill limits on first connection.
- Data deletion obligations if the user disconnects.

None of this has been validated yet, so no live Strava integration — OAuth flow, polling, or webhook — is built in this version. Building it first and validating terms after would risk having to rip out working code.

## What exists today

- `running_activities` table (`source` ∈ `manual | strava | file_import`, `external_id` unique per source) — generic enough for Strava data later without a schema change.
- `integrations` table — a status stub (`not_connected | pending | connected | error`) with no writer yet.

## Fallback (available now)

Manual entry of running activities directly in the app. A GPX/TCX/CSV file-import path (`source = 'file_import'`) is a reasonable next addition if Strava's terms turn out to restrict AI processing — it reads user-owned export files rather than depending on API access at all.

## Before building the real integration

1. Read Strava's current API Agreement and Brand Guidelines for AI/ML processing restrictions.
2. Check whether an official MCP or partner integration exists that's more permissive than raw REST API access.
3. Confirm authentication model (OAuth scopes needed), subscription tier requirements, and rate limits.
4. Decide whether activity data can be stored (not just displayed transiently) and for how long.
5. Only then implement `sync_events` (not yet created) and the OAuth/polling flow.
